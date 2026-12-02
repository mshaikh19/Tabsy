const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${process.env.API_BASE_URL}/api/v1/auth/google/callback`,
        scope: ["profile", "email"],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails && profile.emails[0] && profile.emails[0].value;
          if (!email) {
            return done(new Error("Google account did not share an email address"), null);
          }

          let user = await User.findOne({ "oauth.googleId": profile.id });

          if (!user) {
            user = await User.findOne({ email });
            if (user) {
              user.oauth.googleId = profile.id;
              if (profile.photos && profile.photos[0] && !user.avatarUrl) {
                user.avatarUrl = profile.photos[0].value;
              }
              await user.save();
            } else {
              user = await User.create({
                name: profile.displayName || email.split("@")[0],
                email,
                "oauth.googleId": profile.id,
                avatarUrl: profile.photos && profile.photos[0] ? profile.photos[0].value : null,
                emailVerified: true,
              });
            }
          }

          // Tokens are issued in authController.handleOAuthCallback, which has
          // the full persisted user document.
          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
}

module.exports = passport;