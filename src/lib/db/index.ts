import { isSupabaseConfigured } from '@/lib/env';
import { localDb } from './local-store';
import { supabaseDb } from './supabase-store';

function db() {
  return isSupabaseConfigured() ? supabaseDb : localDb;
}

export const getSiteSettings = () => db().getSiteSettings();
export const updateSiteSettings = (...args: Parameters<typeof localDb.updateSiteSettings>) =>
  db().updateSiteSettings(...args);
export const getProfileById = (...args: Parameters<typeof localDb.getProfileById>) =>
  db().getProfileById(...args);

export const authenticateLocalUser = localDb.authenticateLocalUser;
export const registerLocalUser = localDb.registerLocalUser;

export const listBeats = (...args: Parameters<typeof localDb.listBeats>) =>
  db().listBeats(...args);
export const getBeatById = (...args: Parameters<typeof localDb.getBeatById>) =>
  db().getBeatById(...args);
export const getBeatBySlug = (...args: Parameters<typeof localDb.getBeatBySlug>) =>
  db().getBeatBySlug(...args);
export const createBeat = (...args: Parameters<typeof localDb.createBeat>) =>
  db().createBeat(...args);
export const updateBeat = (...args: Parameters<typeof localDb.updateBeat>) =>
  db().updateBeat(...args);
export const deleteBeat = (...args: Parameters<typeof localDb.deleteBeat>) =>
  db().deleteBeat(...args);
export const incrementBeatPlays = (...args: Parameters<typeof localDb.incrementBeatPlays>) =>
  db().incrementBeatPlays(...args);

export const listLicenses = (...args: Parameters<typeof localDb.listLicenses>) =>
  db().listLicenses(...args);
export const createLicense = (...args: Parameters<typeof localDb.createLicense>) =>
  db().createLicense(...args);
export const updateLicense = (...args: Parameters<typeof localDb.updateLicense>) =>
  db().updateLicense(...args);
export const deleteLicense = (...args: Parameters<typeof localDb.deleteLicense>) =>
  db().deleteLicense(...args);

export const listBulkDeals = (...args: Parameters<typeof localDb.listBulkDeals>) =>
  db().listBulkDeals(...args);
export const createBulkDeal = (...args: Parameters<typeof localDb.createBulkDeal>) =>
  db().createBulkDeal(...args);
export const updateBulkDeal = (...args: Parameters<typeof localDb.updateBulkDeal>) =>
  db().updateBulkDeal(...args);
export const deleteBulkDeal = (...args: Parameters<typeof localDb.deleteBulkDeal>) =>
  db().deleteBulkDeal(...args);

export const listCoupons = () => db().listCoupons();
export const getCouponByCode = (...args: Parameters<typeof localDb.getCouponByCode>) =>
  db().getCouponByCode(...args);
export const createCoupon = (...args: Parameters<typeof localDb.createCoupon>) =>
  db().createCoupon(...args);
export const updateCoupon = (...args: Parameters<typeof localDb.updateCoupon>) =>
  db().updateCoupon(...args);
export const deleteCoupon = (...args: Parameters<typeof localDb.deleteCoupon>) =>
  db().deleteCoupon(...args);

export const createOrder = (...args: Parameters<typeof localDb.createOrder>) =>
  db().createOrder(...args);
export const getOrderById = (...args: Parameters<typeof localDb.getOrderById>) =>
  db().getOrderById(...args);
export const listOrders = (...args: Parameters<typeof localDb.listOrders>) =>
  db().listOrders(...args);
export const setOrderPreferenceId = (...args: Parameters<typeof localDb.setOrderPreferenceId>) =>
  db().setOrderPreferenceId(...args);
export const markOrderPaid = (...args: Parameters<typeof localDb.markOrderPaid>) =>
  db().markOrderPaid(...args);
export const updateOrderStatus = (...args: Parameters<typeof localDb.updateOrderStatus>) =>
  db().updateOrderStatus(...args);
export const getDashboardStats = () => db().getDashboardStats();
