export declare const fetchWrapper: (URI: URL | RequestInfo, options?: RequestInit | undefined) => Promise<Response>;
export declare const logout: () => Promise<void>;
export declare const getToken: () => string;
export declare const refreshToken: () => Promise<boolean>;
