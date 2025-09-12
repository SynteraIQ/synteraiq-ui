import { ComplianceIQClient } from '@synteraiq/compliance-iq';
import { env } from '@/config/env';
import { authStorage } from '../utils/auth-storage';
import { refreshAuth } from '../utils/auth-utils';

export const getComplianceIQClient = () => {
    const client = new ComplianceIQClient({
        baseUrl: env.API_URL,
        accessToken: authStorage.getAccessToken(),
        onAccessTokenExpired: () => refreshAuth().then(() => authStorage.getAccessToken() || '')
    });

    return client;
}