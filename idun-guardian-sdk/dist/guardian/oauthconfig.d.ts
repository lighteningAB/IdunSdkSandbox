export default class SignupComponent {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
    timerId: NodeJS.Timeout | undefined;
    refreshing: boolean;
    private handleWebOAuth;
    private handleNativeOAuth;
    onOAuthBtnClick(): Promise<null | object>;
    onOAuthRefreshBtnClick(refreshToken: string): () => Promise<boolean>;
    onLogoutClick(): Promise<void>;
    private handleWebSignOut;
    private handleNativeSignOut;
}
