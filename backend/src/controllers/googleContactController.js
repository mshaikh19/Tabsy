const crypto = require("crypto");
const User = require("../models/User");
const Contact = require("../models/Contact");
const {
  getAuthUrl,
  getTokens,
  getPeopleService,
  listConnections,
  revokeAccess,
} = require("../config/googleOAuth");
const { AppError } = require("../middleware/error.middleware");

const generateState = () => crypto.randomBytes(32).toString("hex");

const googleAuth = async (req, res, next) => {
  try {
    const state = generateState();
    req.session.googleOAuthState = state;
    const authUrl = getAuthUrl(state);
    res.status(200).json({ status: "success", data: { authUrl } });
  } catch (error) {
    next(error);
  }
};

const googleCallback = async (req, res, next) => {
  try {
    const { code, state, error } = req.query;

    if (error) {
      return res.redirect(`${process.env.FRONTEND_URL}/add-friend?google_error=${encodeURIComponent(error)}`);
    }

    if (!code || !state) {
      return res.redirect(`${process.env.FRONTEND_URL}/add-friend?google_error=missing_params`);
    }

    if (state !== req.session.googleOAuthState) {
      return res.redirect(`${process.env.FRONTEND_URL}/add-friend?google_error=invalid_state`);
    }

    delete req.session.googleOAuthState;

    const tokens = await getTokens(code);

    if (!tokens.refresh_token) {
      return res.redirect(`${process.env.FRONTEND_URL}/add-friend?google_error=no_refresh_token`);
    }

    req.user.googleContacts = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      scope: tokens.scope,
      expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
      connectedAt: new Date(),
    };

    await req.user.save();

    res.redirect(`${process.env.FRONTEND_URL}/add-friend?google_connected=true`);
  } catch (error) {
    console.error("Google callback error:", error);
    res.redirect(`${process.env.FRONTEND_URL}/add-friend?google_error=callback_failed`);
  }
};

const googleList = async (req, res, next) => {
  try {
    if (!req.user.googleContacts?.refreshToken) {
      throw new AppError("Google Contacts not connected", 400, "NOT_CONNECTED");
    }

    const peopleService = await getPeopleService(
      req.user.googleContacts.accessToken,
      req.user.googleContacts.refreshToken,
    );

    const connections = await listConnections(peopleService);

    const contacts = connections.map((person) => {
      const name = person.names?.[0]?.displayName || "Unknown";
      const emails = person.emailAddresses?.map((e) => e.value.toLowerCase()) || [];
      const phones = person.phoneNumbers?.map((p) => p.value) || [];

      return {
        resourceName: person.resourceName,
        name,
        emails,
        phones,
        source: "google",
        metadata: person.metadata,
      };
    });

    res.status(200).json({ status: "success", results: contacts.length, data: { contacts } });
  } catch (error) {
    if (error.message?.includes("invalid_grant") || error.message?.includes("refresh token")) {
      req.user.googleContacts = null;
      await req.user.save();
      return next(new AppError("Google authorization expired. Please reconnect.", 401, "TOKEN_EXPIRED"));
    }
    next(error);
  }
};

const googleDisconnect = async (req, res, next) => {
  try {
    if (req.user.googleContacts?.accessToken) {
      try {
        await revokeAccess(req.user.googleContacts.accessToken);
      } catch (revokeError) {
        console.warn("Failed to revoke Google access:", revokeError.message);
      }
    }

    req.user.googleContacts = null;
    await req.user.save();

    res.status(200).json({ status: "success", message: "Google Contacts disconnected" });
  } catch (error) {
    next(error);
  }
};

const googleStatus = async (req, res, next) => {
  try {
    const connected = !!req.user.googleContacts?.refreshToken;
    res.status(200).json({
      status: "success",
      data: {
        connected,
        connectedAt: req.user.googleContacts?.connectedAt || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  googleAuth,
  googleCallback,
  googleList,
  googleDisconnect,
  googleStatus,
};