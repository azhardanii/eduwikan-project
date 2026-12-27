import { DEMO_MEMBER, generateReferralCode } from '../data/appData';
import { usePersistentState } from './shared';

export function emptyApplication() {
  return {
    status: 'unregistered', // 'unregistered' | 'pending' | 'approved'
    name: DEMO_MEMBER.name,
    email: DEMO_MEMBER.email,
    whatsapp: '',
    referralCode: generateReferralCode(DEMO_MEMBER.name),
    productLinks: {},
  };
}

/**
 * The logged-in member's affiliate application. Member dashboard and admin
 * panel read the same stored record, so the demo flow (apply -> admin
 * approves -> link active) works across both until a backend exists.
 */
export function useAffiliateApplication() {
  return usePersistentState('affiliate-application', emptyApplication());
}
