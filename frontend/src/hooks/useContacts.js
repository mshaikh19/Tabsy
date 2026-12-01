import { useState, useCallback, useEffect } from "react";
import { contactsService } from "../services/contactsService";
import { friendService } from "../services";

export function useContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  const loadContacts = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await contactsService.listContacts(params);
      setContacts(data);
    } catch (err) {
      setError(err.message || "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const data = await contactsService.stats();
      setStats(data);
    } catch (err) {
      console.error("Failed to load contact stats:", err);
    }
  }, []);

  const syncContacts = useCallback(async (contactsData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await contactsService.sync(contactsData);
      await loadContacts();
      await loadStats();
      return result;
    } catch (err) {
      setError(err.message || "Failed to sync contacts");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadContacts, loadStats]);

  const inviteContact = useCallback(async (contactId, method = "email") => {
    try {
      return await contactsService.invite(contactId, { method });
    } catch (err) {
      setError(err.message || "Failed to invite contact");
      throw err;
    }
  }, []);

  const bulkInvite = useCallback(async (contactIds, method = "email") => {
    try {
      return await contactsService.bulkInvite(contactIds, { method });
    } catch (err) {
      setError(err.message || "Failed to invite contacts");
      throw err;
    }
  }, []);

  const matchContacts = useCallback(async (contactsData) => {
    setLoading(true);
    setError(null);
    try {
      return await contactsService.matchContacts(contactsData);
    } catch (err) {
      setError(err.message || "Failed to match contacts");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const saveManualContact = useCallback(async (contact) => {
    setLoading(true);
    setError(null);
    try {
      return await contactsService.saveManualContact(contact);
    } catch (err) {
      setError(err.message || "Failed to save contact");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addFriend = useCallback(async (userId) => {
    try {
      return await friendService.send({ recipientId: userId });
    } catch (err) {
      setError(err.message || "Failed to send friend request");
      throw err;
    }
  }, []);

  const googleAuth = useCallback(async () => {
    try {
      return await contactsService.googleAuth();
    } catch (err) {
      setError(err.message || "Failed to start Google auth");
      throw err;
    }
  }, []);

  const googleList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      return await contactsService.googleList();
    } catch (err) {
      setError(err.message || "Failed to load Google contacts");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const googleStatus = useCallback(async () => {
    try {
      return await contactsService.googleStatus();
    } catch (err) {
      setError(err.message || "Failed to check Google status");
      throw err;
    }
  }, []);

  const googleDisconnect = useCallback(async () => {
    try {
      return await contactsService.googleDisconnect();
    } catch (err) {
      setError(err.message || "Failed to disconnect Google");
      throw err;
    }
  }, []);

  return {
    contacts,
    loading,
    error,
    stats,
    loadContacts,
    loadStats,
    syncContacts,
    inviteContact,
    bulkInvite,
    matchContacts,
    saveManualContact,
    addFriend,
    googleAuth,
    googleList,
    googleStatus,
    googleDisconnect,
    clearError: () => setError(null),
  };
}

export function useContactMatching() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const match = useCallback(async (contacts) => {
    setLoading(true);
    setError(null);
    try {
      const data = await contactsService.matchContacts(contacts);
      setResults(data);
      return data;
    } catch (err) {
      setError(err.message || "Failed to match contacts");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResults(null);
    setError(null);
  }, []);

  return { results, loading, error, match, clear };
}