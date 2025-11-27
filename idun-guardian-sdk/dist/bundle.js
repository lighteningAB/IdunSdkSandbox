import { textToDataView, numbersToDataView, BleClient } from '@capacitor-community/bluetooth-le';
import { EventEmitter } from 'events';
import { TimeBuffer, WebsocketEvents, WebsocketBuilder } from 'websocket-ts';
import { OAuth2Client } from '@byteowls/capacitor-oauth2';
import { WebUtils } from '@byteowls/capacitor-oauth2/dist/esm/web-utils.js';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';

/******************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
/* global Reflect, Promise, SuppressedError, Symbol */


function __awaiter(thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
}

typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
};

const AUTH_BASE_URL = process.env.NEXT_PUBLIC_AUTH_BASE_URL || 'https://oauth.idun.cloud';
const APP_ID_WEB = process.env.NEXT_PUBLIC_AUTH_APPID_WEB || '2f1vb4lc3gccb3to1o5vm79fba';
const APP_ID_ANDROID = process.env.NEXT_PUBLIC_AUTH_APPID_ANDROID || '51do9ug24c99hrfr79q4m5o3jq';
const APP_ID_IOS = process.env.NEXT_PUBLIC_AUTH_APPID_IOS || '1tcpc8nvgseme68v1iqd72h6i';
const ANDROID_URI_SCHEME = process.env.NEXT_PUBLIC_URI_SCHEME_ANDROID || 'com.idunguardian.console';
const IOS_URI_SCHEME = process.env.NEXT_PUBLIC_URI_SCHEME_IOS || 'com.idunguardian.app';
const options = {
    authorizationBaseUrl: AUTH_BASE_URL + '/oauth2/authorize',
    accessTokenEndpoint: AUTH_BASE_URL + '/oauth2/token',
    scope: 'openid email',
    resourceUrl: AUTH_BASE_URL + '/oauth2/userInfo',
    logsEnabled: false,
    web: {
        appId: APP_ID_WEB,
        responseType: 'code',
        redirectUrl: '',
        logoutRedirectUrl: '',
        windowTarget: 'idun_cognito_login',
        windowOptions: 'popup'
        //windowReplace: true
    },
    android: {
        appId: APP_ID_ANDROID,
        responseType: 'code',
        redirectUrl: ANDROID_URI_SCHEME + '://auth/cognito/callback',
        logoutRedirectUrl: ANDROID_URI_SCHEME + '://logout'
    },
    ios: {
        appId: APP_ID_IOS,
        responseType: 'code', // if you configured a ios app in google dev console the value must be "code"
        redirectUrl: IOS_URI_SCHEME + '://auth/cognito/callback', // Bundle ID from google dev console
        logoutRedirectUrl: IOS_URI_SCHEME + '://logout',
        logsEnabled: false
    },
    tokenRefreshTolSecs: 120, // refresh token x secs before expiry
    logoutUrl: AUTH_BASE_URL + '/logout'
};
class SignupComponent {
    constructor() {
        // Try to load tokens from localStorage
        try {
            const storedAccessToken = localStorage.getItem('guardian_access_token');
            const storedRefreshToken = localStorage.getItem('guardian_refresh_token');
            const storedExpiresAt = localStorage.getItem('guardian_expires_at');
            
            if (storedAccessToken && storedRefreshToken && storedExpiresAt) {
                this.accessToken = storedAccessToken;
                this.refreshToken = storedRefreshToken;
                this.expiresAt = parseInt(storedExpiresAt, 10);
            } else {
                this.accessToken = '';
                this.refreshToken = '';
                this.expiresAt = 0;
            }
        } catch (e) {
            // Fallback if localStorage is not available
            this.accessToken = '';
            this.refreshToken = '';
            this.expiresAt = 0;
        }
        this.timerId = undefined;
        this.refreshing = false;
    }
    // Helper method to save tokens to localStorage
    saveTokensToStorage() {
        try {
            if (this.accessToken && this.refreshToken && this.expiresAt) {
                localStorage.setItem('guardian_access_token', this.accessToken);
                localStorage.setItem('guardian_refresh_token', this.refreshToken);
                localStorage.setItem('guardian_expires_at', this.expiresAt.toString());
            }
        } catch (e) {
            console.error('Failed to save tokens to localStorage:', e);
        }
    }
    // Helper method to clear tokens from localStorage
    clearTokensFromStorage() {
        try {
            localStorage.removeItem('guardian_access_token');
            localStorage.removeItem('guardian_refresh_token');
            localStorage.removeItem('guardian_expires_at');
        } catch (e) {
            console.error('Failed to clear tokens from localStorage:', e);
        }
    }
    handleWebOAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            const baseUrl = window.location.href.split('auth/').at(0) || '';
            options.web.redirectUrl = baseUrl.toString() + 'auth/cognito/callback';
            options.web.logoutRedirectUrl = baseUrl.toString() + 'logout';
            const params = new URLSearchParams(document.location.search);
            const code = params.get('code');
            if (!code) {
                window.location.href = WebUtils.getAuthorizationUrl(yield WebUtils.buildWebOptions(options));
                return null;
            }
            else {
                const response = yield fetch(options.accessTokenEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: WebUtils.getTokenEndpointData(yield WebUtils.buildWebOptions(options), code)
                });
                const tokenResponse = (yield response.json());
                let expiresIn = 0;
                this.accessToken = tokenResponse.access_token;
                this.refreshToken = tokenResponse.refresh_token;
                expiresIn = tokenResponse.expires_in;
                this.expiresAt = Date.now() + expiresIn * 1000;
                this.saveTokensToStorage();
                const timeout = (expiresIn - options.tokenRefreshTolSecs) * 1000;
                this.timerId = setTimeout(() => {
                    void this.onOAuthRefreshBtnClick(this.refreshToken)();
                }, timeout);
                console.log('accessToken', this.accessToken);

                if (this.accessToken)

                    return {
                        accessToken: this.accessToken,
                        expiresAt: this.expiresAt,
                        refreshToken: this.refreshToken
                    };
                else
                    return null;
            }
        });
    }
    handleNativeOAuth() {
        return __awaiter(this, void 0, void 0, function* () {
            const typedResponse = (yield OAuth2Client.authenticate(options));
            let expiresIn = 0;
            this.accessToken = typedResponse.access_token_response.access_token; // storage recommended for android logout
            this.refreshToken = typedResponse.access_token_response.refresh_token;
            if (Capacitor.getPlatform() === 'android') {
                this.expiresAt = typedResponse.access_token_response.expires_at
                    ? typedResponse.access_token_response.expires_at
                    : 0;
                expiresIn = (this.expiresAt - Date.now()) / 1000;
            }
            else {
                expiresIn = typedResponse.access_token_response.expires_in; //TODO: On android, check expires_AT!!
                this.expiresAt = Date.now() + expiresIn * 1000;
            }
            this.saveTokensToStorage();
            const timeout = (expiresIn - options.tokenRefreshTolSecs) * 1000;
            this.timerId = setTimeout(() => {
                void this.onOAuthRefreshBtnClick(this.refreshToken)();
            }, timeout);
            if (this.accessToken)
                return {
                    accessToken: this.accessToken,
                    expiresAt: this.expiresAt,
                    refreshToken: this.refreshToken
                };
            else
                return null;
        });
    }
    onOAuthBtnClick() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // WEB
                if (!Capacitor.isNativePlatform()) {
                    return yield this.handleWebOAuth();
                }
                else {
                    //NATIVE
                    return yield this.handleNativeOAuth();
                }
            }
            catch (reason) {
                console.error('OAuth failed', reason);
                return null;
            }
        });
    }
    onOAuthRefreshBtnClick(refreshToken) {
        return () => __awaiter(this, void 0, void 0, function* () {
            if (!refreshToken) {
                console.error('No refresh token found. Log in with OAuth first.');
                return false;
            }
            if (this.refreshing)
                return true; //already refreshing
            this.refreshing = true;
            try {
                const response = yield fetch(options.accessTokenEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: new URLSearchParams({
                        grant_type: 'refresh_token',
                        refresh_token: `${refreshToken}`,
                        client_id: Capacitor.getPlatform() == 'android'
                            ? options.android.appId
                            : Capacitor.getPlatform() == 'ios'
                                ? options.ios.appId
                                : options.web.appId
                    })
                });
                const typedResponse = (yield response.json());
                let expiresIn = 0;
                this.accessToken = typedResponse.access_token; // storage recommended for android logout
                // console.log('new token: ', this.accessToken)
                expiresIn = typedResponse.expires_in;
                this.expiresAt = Date.now() + expiresIn * 1000;
                this.saveTokensToStorage();
                clearTimeout(this.timerId);
                const timeout = (expiresIn - options.tokenRefreshTolSecs) * 1000;
                this.timerId = setTimeout(() => {
                    void this.onOAuthRefreshBtnClick(refreshToken)();
                }, timeout);
            }
            catch (reason) {
                console.error('Refreshing token failed', reason);
                this.refreshing = false;
                return false;
            }
            this.refreshing = false;
            return true;
        });
    }
    onLogoutClick() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield OAuth2Client.logout(options, this.accessToken // only used on android
                );
                this.accessToken = '';
                this.refreshToken = '';
                this.expiresAt = 0;
                this.clearTokensFromStorage();
                clearTimeout(this.timerId);
                this.timerId = undefined;
                const l = options.logoutUrl +
                    '?' +
                    new URLSearchParams({
                        logout_uri: Capacitor.getPlatform() === 'web'
                            ? `${options.web.logoutRedirectUrl}`
                            : Capacitor.getPlatform() === 'android'
                                ? `${options.android.logoutRedirectUrl}`
                                : Capacitor.getPlatform() === 'ios'
                                    ? `${options.ios.logoutRedirectUrl}`
                                    : '',
                        client_id: Capacitor.getPlatform() === 'web'
                            ? `${options.web.appId}`
                            : Capacitor.getPlatform() === 'android'
                                ? `${options.android.appId}`
                                : Capacitor.getPlatform() === 'ios'
                                    ? `${options.ios.appId}`
                                    : ''
                    }).toString();
                if (Capacitor.isNativePlatform()) {
                    yield this.handleNativeSignOut(l);
                }
                else {
                    yield this.handleWebSignOut(l);
                }
            }
            catch (reason) {
                console.error('OAuth logout failed', reason);
            }
        });
    }
    handleWebSignOut(url) {
        return __awaiter(this, void 0, void 0, function* () {
            window.location.replace(url);
            return Promise.resolve();
        });
    }
    handleNativeSignOut(url) {
        return __awaiter(this, void 0, void 0, function* () {
            yield Browser.open({ url });
            yield Browser.addListener('browserPageLoaded', () => { });
            yield Browser.close();
        });
    }
}

const Auth = new SignupComponent();
const fetchWrapper = (URI, options) => __awaiter(void 0, void 0, void 0, function* () {
    if (!Auth.accessToken || !Auth.expiresAt) {
        yield Auth.onOAuthBtnClick();
    }
    else if (Auth.expiresAt < Date.now() + 60 * 1000) {
        try {
            const r = yield Auth.onOAuthRefreshBtnClick(Auth.refreshToken)();
            if (!r)
                yield Auth.onOAuthBtnClick();
        }
        catch (_a) {
            yield Auth.onOAuthBtnClick();
        }
    }
    const newOptions = Object.assign(Object.assign({}, options), { headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${Auth.accessToken}`
        } });
    return fetch(URI, newOptions);
});
const logout = () => __awaiter(void 0, void 0, void 0, function* () {
    yield Auth.onLogoutClick();
});
const getToken = () => {
    return Auth.accessToken;
};
const refreshToken = () => {
    return Auth.onOAuthRefreshBtnClick(Auth.refreshToken)();
};

var StreamsTypes;
(function (StreamsTypes) {
    StreamsTypes["FILTERED_EEG"] = "FILTERED_EEG";
    StreamsTypes["RAW_EEG"] = "RAW_EEG";
})(StreamsTypes || (StreamsTypes = {}));
class BaseMessage {
    constructor() {
        this.platform = Capacitor.getPlatform().toUpperCase();
        this.version = 1;
    }
}
class StartNewRecording extends BaseMessage {
    constructor(deviceId, deviceTs) {
        super();
        this.action = 'startNewRecording';
        this.deviceId = deviceId;
        this.deviceTs = deviceTs;
    }
}
class EndOngoingRecording extends BaseMessage {
    constructor(deviceId, deviceTs, recordingId) {
        super();
        this.action = 'endOngoingRecording';
        this.deviceId = deviceId;
        this.deviceTs = deviceTs;
        this.recordingId = recordingId;
    }
}
class PublishRawMeasurements extends BaseMessage {
    constructor(deviceId, deviceTs, event, recordingId) {
        super();
        this.action = 'publishRawMeasurements';
        this.deviceId = deviceId;
        this.deviceTs = deviceTs;
        this.event = event;
        this.recordingId = recordingId;
    }
}
class subscribeLiveStreamInsights extends BaseMessage {
    constructor(deviceId, deviceTs, recordingId, streamsTypes) {
        super();
        this.action = 'subscribeLiveStreamInsights';
        this.deviceId = deviceId;
        this.deviceTs = deviceTs;
        this.recordingId = recordingId;
        this.streamsTypes = streamsTypes;
    }
}
class SubscribeRealtimePredictions extends BaseMessage {
    constructor(deviceId, deviceTs, recordingId, predictions) {
        super();
        this.action = "subscribeRealtimePredictions";
        this.deviceId = deviceId;
        this.deviceTs = deviceTs;
        this.recordingId = recordingId;
        this.predictions = predictions;
    }
}
class UnsubscribeRealtimePredictions extends BaseMessage {
    constructor(deviceId, deviceTs) {
        super();
        this.action = "unsubscribeRealtimePredictions";
        this.deviceId = deviceId;
        this.deviceTs = deviceTs;
    }
}

var WSEventType;
(function (WSEventType) {
    WSEventType["LIVE_STREAM_INSIGHTS"] = "liveStreamInsights";
    WSEventType["CLIENT_ERROR"] = "clientError";
    WSEventType["RECORDING_UPDATE"] = "recordingUpdate";
    WSEventType["REALTIME_PREDICTIONS_RESPONSE"] = "realtimePredictionsResponse";
    WSEventType["ASYNC_REPORT_NOTIFICATION"] = "asyncReportNotification";
    WSEventType["ASYNC_QS_REPORT_NOTIFICATION"] = "asyncQSReportNotification";
    WSEventType["BRAIN_IMAGE_GEN_RESULT"] = "brainImageGenResult";
})(WSEventType || (WSEventType = {}));
var AsyncReportStatusType;
(function (AsyncReportStatusType) {
    AsyncReportStatusType["IN_PROGRESS"] = "IN_PROGRESS";
    AsyncReportStatusType["COMPLETED"] = "COMPLETED";
    AsyncReportStatusType["FAILED"] = "FAILED";
})(AsyncReportStatusType || (AsyncReportStatusType = {}));
var HeogDirection;
(function (HeogDirection) {
    HeogDirection[HeogDirection["LEFT"] = -1] = "LEFT";
    HeogDirection[HeogDirection["RIGHT"] = 1] = "RIGHT";
})(HeogDirection || (HeogDirection = {}));

var ReportGenerationStatus;
(function (ReportGenerationStatus) {
    ReportGenerationStatus["READY"] = "READY";
    ReportGenerationStatus["IN_PROGRESS"] = "IN_PROGRESS";
})(ReportGenerationStatus || (ReportGenerationStatus = {}));
var RecordingStatus$1;
(function (RecordingStatus) {
    RecordingStatus["NOT_STARTED"] = "NOT_STARTED";
    RecordingStatus["ONGOING"] = "ONGOING";
    RecordingStatus["PROCESSING"] = "PROCESSING";
    RecordingStatus["COMPLETED"] = "COMPLETED";
    RecordingStatus["FAILED"] = "FAILED";
})(RecordingStatus$1 || (RecordingStatus$1 = {}));
var StreamType;
(function (StreamType) {
    StreamType["RAW_EEG"] = "RAW_EEG";
    StreamType["FILTERED_EEG"] = "FILTERED_EEG";
    StreamType["IMU"] = "IMU";
})(StreamType || (StreamType = {}));

const WEBSOCKET_URL = process.env.NEXT_PUBLIC_WEBSOCKET_ENDPOINT
    ? process.env.NEXT_PUBLIC_WEBSOCKET_ENDPOINT // Use to override the default WebSocket endpoint
    : 'wss://ws-api.idun.cloud'; // Production
class WebsocketClient {
    constructor(deviceId) {
        this.socket = null;
        this.isConnecting = false;
        this.isConnected = false;
        this.emitter = new EventEmitter;
        this.buffer = new TimeBuffer(8 * 60000);
        this.listenfunc = (_i, event) => {
            if (event.data) {
                const data = JSON.parse(Buffer.from(event.data, 'base64').toString('binary'));
                switch (data.action) {
                    case WSEventType.LIVE_STREAM_INSIGHTS:
                        this.emitter.emit('liveStreamInsights', data);
                        break;
                    case WSEventType.REALTIME_PREDICTIONS_RESPONSE:
                        this.emitter.emit("realtimePredictionsResponse", data);
                        break;
                    case WSEventType.CLIENT_ERROR:
                        this.emitter.emit('clientError', data);
                        break;
                    case WSEventType.RECORDING_UPDATE:
                        this.emitter.emit('recordingUpdate', data);
                        break;
                    case WSEventType.ASYNC_REPORT_NOTIFICATION:
                        this.emitter.emit('asyncReportNotification', data);
                        break;
                    case WSEventType.ASYNC_QS_REPORT_NOTIFICATION:
                        this.emitter.emit('asyncQSReportNotification', data);
                        break;
                    case WSEventType.BRAIN_IMAGE_GEN_RESULT:
                        this.emitter.emit('brainImageGenResult', data);
                        break;
                }
            }
        };
        this.deviceId = deviceId;
        this.recordingId = 0;
        this.connectWebSocket();
    }
    connectWebSocket() {
        var _a, _b;
        if (this.isConnecting || this.isConnected)
            return false;
        this.isConnecting = true;
        (_a = this.socket) === null || _a === void 0 ? void 0 : _a.removeEventListener(WebsocketEvents.message, this.listenfunc);
        (_b = this.socket) === null || _b === void 0 ? void 0 : _b.close();
        const auth_str = 'Bearer ' + getToken();
        this.socket = new WebsocketBuilder(WEBSOCKET_URL +
            '?' +
            new URLSearchParams({
                authorization: auth_str
            }).toString())
            //.withBackoff(new ConstantBackoff(5000)) does not allow to update url(+token) for retry
            .withBuffer(this.buffer) // 8 min
            .onOpen(() => {
            var _a;
            //console.log('WS onOpen')
            (_a = this.socket) === null || _a === void 0 ? void 0 : _a.addEventListener(WebsocketEvents.message, this.listenfunc);
            this.isConnected = true;
            this.isConnecting = false;
        })
            .onClose((_instance, _reason) => {
            var _a, _b;
            //console.log('WS onClose: ', reason)
            (_a = this.socket) === null || _a === void 0 ? void 0 : _a.removeEventListener(WebsocketEvents.message, this.listenfunc);
            (_b = this.socket) === null || _b === void 0 ? void 0 : _b.close();
            refreshToken().catch(() => { });
            setTimeout(() => this.connectWebSocket(), 2000);
            this.isConnected = false;
            this.isConnecting = false; // or true?
        })
            .onError(() => {
            var _a, _b;
            //console.log('WS onError')
            (_a = this.socket) === null || _a === void 0 ? void 0 : _a.removeEventListener(WebsocketEvents.message, this.listenfunc);
            (_b = this.socket) === null || _b === void 0 ? void 0 : _b.close();
            refreshToken().catch(() => { });
            setTimeout(() => this.connectWebSocket(), 5000);
            this.isConnected = false;
            this.isConnecting = false; // or true?
            //throw new Error('Could not connect to WebSocket server')
        })
            .build();
        return true;
    }
    startNewRecording() {
        return __awaiter(this, void 0, void 0, function* () {
            const message = new StartNewRecording(this.deviceId, Date.now());
            const messageJson = JSON.stringify(message);
            if (this.socket) {
                this.socket.send(messageJson);
            }
            else {
                console.log('not connected');
            }
            return new Promise((resolve, reject) => {
                const timeout = setTimeout(() => reject(new Error('Could not start new recording')), 15000);
                this.emitter.addListener('recordingUpdate', (e) => {
                    if (e.status == RecordingStatus$1.NOT_STARTED) {
                        clearTimeout(timeout);
                        this.setRecordingId(Number(e.recordingId));
                        resolve(Number(e.recordingId));
                    }
                });
            });
        });
    }
    setRecordingId(recordingId) {
        this.recordingId = recordingId;
    }
    endOngoingRecording(recordingId) {
        const message = new EndOngoingRecording(this.deviceId, Date.now(), recordingId ? recordingId : this.recordingId);
        const messageJson = JSON.stringify(message);
        if (this.socket) {
            this.socket.send(messageJson);
        }
        else {
            console.log('not connected');
        }
    }
    publishRawMeasurements(data, recordingId, timestamp) {
        const event = window.btoa(String.fromCharCode(...new Uint8Array(data.buffer)));
        const message = new PublishRawMeasurements(this.deviceId, timestamp, event, recordingId);
        const messageJson = JSON.stringify(message);
        if (this.socket) {
            this.socket.send(messageJson);
        }
        else {
            console.log('not connected');
        }
        //this.socket?.underlyingWebsocket?.OPEN
    }
    subscribeLiveStreamInsights(streamsTypes = []) {
        const message = new subscribeLiveStreamInsights(this.deviceId, Date.now(), this.recordingId, streamsTypes);
        const messageJson = JSON.stringify(message);
        if (this.socket) {
            this.socket.send(messageJson);
        }
        else {
            console.log('not connected');
        }
    }
    stopLiveStreamInsights() {
        return __awaiter(this, void 0, void 0, function* () {
            this.subscribeLiveStreamInsights();
            return Promise.resolve(); // maintain the method signature
        });
    }
    subscribeRealtimePredictions(predictions, listener) {
        const message = new SubscribeRealtimePredictions(this.deviceId, Date.now(), this.recordingId, predictions);
        const messageJson = JSON.stringify(message);
        if (this.socket) {
            this.socket.send(messageJson);
        }
        else {
            console.log('not connected');
        }
        this.emitter.addListener("realtimePredictionsResponse", listener);
    }
    unsubscribeRealtimePredictions() {
        const message = new UnsubscribeRealtimePredictions(this.deviceId, Date.now());
        const messageJson = JSON.stringify(message);
        if (this.socket) {
            this.socket.send(messageJson);
        }
        else {
            console.log('not connected');
        }
        this.emitter.removeAllListeners("realtimePredictionsResponse");
    }
    startListeningToAsyncReportNotifications(listener) {
        this.emitter.addListener('asyncReportNotification', listener);
    }
    stopListeningToAsyncReportNotifications() {
        this.emitter.removeAllListeners('asyncReportNotification');
    }
    startListeningToAsyncQSReportNotifications(listener) {
        this.emitter.addListener('asyncQSReportNotification', listener);
    }
    stopListeningToAsyncQSReportNotifications() {
        this.emitter.removeAllListeners('asyncQSReportNotification');
    }
    startListeningBrainImageGenResult(listener) {
        this.emitter.addListener('brainImageGenResult', listener);
    }
    stopListeningBrainImageGenResult() {
        this.emitter.removeAllListeners('brainImageGenResult');
    }
}

const REST_URL = process.env.NEXT_PUBLIC_REST_ENDPOINT
    ? process.env.NEXT_PUBLIC_REST_ENDPOINT // Use to override the default REST endpoint
    : 'https://api.idun.cloud'; // Production
var FileTypes;
(function (FileTypes) {
    FileTypes["EEG"] = "EEG";
    FileTypes["IMU"] = "IMU";
    FileTypes["IMPEDANCE"] = "IMPEDANCE";
    FileTypes["QUALITY_SCORE"] = "QUALITY_SCORE";
})(FileTypes || (FileTypes = {}));
var ReportTypes;
(function (ReportTypes) {
    ReportTypes["DAYTIME"] = "daytime-report";
    ReportTypes["SLEEP"] = "sleep-report";
})(ReportTypes || (ReportTypes = {}));
class RestClient {
    updateRecordingDisplayName(recordingId, newName) {
        return __awaiter(this, void 0, void 0, function* () {
            const newNameDTO = {
                displayName: newName
            };
            return this.post(`/api/recording/${recordingId}/update`, newNameDTO);
        });
    }
    getRecordings() {
        return __awaiter(this, arguments, void 0, function* (limit = 20, status, page_index) {
            const queryParams = {
                pageSize: limit
            };
            if (status)
                queryParams.status = status;
            if (page_index)
                queryParams.lastEvaluatedKey = page_index;
            return this.get('/api/recording', queryParams);
        });
    }
    stopRecording(recordingId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.post(`/api/recording/${recordingId}/end-recording`);
        });
    }
    deleteRecording(recordingId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.delete(`/api/recording/${recordingId}`);
        });
    }
    getUserInfo() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.get('/api/user-info');
        });
    }
    getUserProfile() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.get('/api/me');
        });
    }
    getDownloadRawRecordingData(recordingId, filetype) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.get(`/api/recording/${recordingId}/data/${filetype}/download`);
        });
    }
    generateReport(recordingId, reporttype) {
        return __awaiter(this, void 0, void 0, function* () {
            const path = `/api/recording/${recordingId}/${reporttype}/generate`;
            return this.post(path);
        });
    }
    getReport(recordingId, reporttype) {
        return __awaiter(this, void 0, void 0, function* () {
            // returns res.status, and if status=="READY" also res.url
            return yield this.get(`/api/recording/${recordingId}/${reporttype}/download`);
        });
    }
    downloadReport(reportId, reporttype) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.get(`/api/report/${reportId}/${reporttype}/download`);
        });
    }
    setRecordingExperimentResults(recordingId, experiment) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.post(`/api/recording/${recordingId}/experiment`, experiment);
        });
    }
    getReports(recordingId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.get(`/api/recording/${recordingId}/reports`);
        });
    }
    setTutorialCompleted(completed) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.post(`/api/me/tutorial-completed/${completed}`);
        });
    }
    generateBrainImage(recordingId, calmScore) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.post(`/api/brain-image/generate?recordingId=${recordingId}&calmScore=${calmScore}`);
        });
    }
    uploadHardwareVersion(request) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.post('/api/set-device-type', request);
                return true;
            }
            catch (error) {
                console.error('Failed to upload hardware version:', error);
                return false;
            }
        });
    }
    // Music-related methods
    getPlaylists() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.get('/api/music-player/playlists');
        });
    }
    addToPlaylist(playlistId, trackId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.post(`/api/music-player/playlist/${playlistId}/add-track/${trackId}`);
        });
    }
    removeFromPlaylist(playlistId, trackId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.post(`/api/music-player/playlist/${playlistId}/remove-track/${trackId}`);
        });
    }
    createPlaylist(request) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!request.name || request.name.trim().length === 0) {
                throw new Error('Playlist name cannot be empty');
            }
            return this.post('/api/music-player/playlist', request);
        });
    }
    deletePlaylist(playlistId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.delete(`/api/music-player/playlist/${playlistId}`);
        });
    }
    uploadSound(file, playlistId) {
        return __awaiter(this, void 0, void 0, function* () {
            // Validate MP3 only
            if (!['audio/mpeg', 'audio/mp3'].includes(file.type)) {
                throw new Error('Please select an MP3 file');
            }
            if (file.size > 10 * 1024 * 1024) {
                throw new Error('File size must be less than 10MB');
            }
            // Validate filename
            const filename = file.name;
            console.log('Filename:', filename);
            // Validate filename format
            if (!/^[a-zA-Z0-9 ._-]+$/.test(filename)) {
                throw new Error('Filename can only contain letters, numbers, spaces, dots, hyphens, and underscores');
            }
            if (filename.length > 100) {
                throw new Error('Filename must be 100 characters or less');
            }
            // Step 1: Save track to playlist and get trackId
            const saveTrackRequest = {
                playlistId: playlistId,
                trackName: filename
            };
            const saveTrackResponse = yield this.post(`/api/music-player/playlist/${playlistId}/save-track`, saveTrackRequest);
            // Step 2: Get presigned URL for upload
            const presignedUrlRequest = {
                filename: filename,
                contentType: file.type,
                trackId: saveTrackResponse.trackId
            };
            const presignedUrlResponse = yield this.post('/api/music-player/upload-track-presigned-url', presignedUrlRequest);
            // Step 3: Upload file to S3 using presigned URL
            yield fetch(presignedUrlResponse.url, {
                method: presignedUrlResponse.method,
                body: file,
                headers: Object.assign({}, presignedUrlResponse.headers)
            });
            return {
                success: true,
                trackId: saveTrackResponse.trackId,
                message: 'Uploaded successfully'
            };
        });
    }
    get(path, params) {
        return __awaiter(this, void 0, void 0, function* () {
            const headers = new Headers();
            const requestOptions = {
                method: 'GET',
                headers
            };
            const url = new URL(REST_URL + path);
            if (params) {
                Object.entries(params).forEach(([key, value]) => {
                    url.searchParams.append(key, value.toString());
                });
            }
            let response;
            try {
                response = yield fetchWrapper(url.toString(), requestOptions);
            }
            catch (_a) {
                throw new Error('Could not connect to HTTP server');
            }
            let returnData;
            try {
                const contentType = response.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    throw new Error('Expected JSON response');
                }
                returnData = (yield response.json());
            }
            catch (_b) {
                throw new Error('Failed to parse response data as JSON');
            }
            return returnData;
        });
    }
    delete(path) {
        return __awaiter(this, void 0, void 0, function* () {
            const headers = new Headers();
            const requestOptions = {
                method: 'DELETE',
                headers
            };
            const response = yield fetchWrapper(REST_URL + path, requestOptions).catch(() => {
                throw new Error('Could not connect to HTTP server');
            });
            if (!response.ok) {
                throw new Error(`Failed to delete. HTTP status code: ${response.status}`);
            }
        });
    }
    post(path, value) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const headers = new Headers();
            headers.append('Content-Type', 'application/json');
            const requestOptions = {
                method: 'POST',
                headers
            };
            if (value !== undefined) {
                requestOptions.body = JSON.stringify(value);
            }
            let response;
            try {
                response = yield fetchWrapper(REST_URL + path, requestOptions);
            }
            catch (e) {
                throw new Error(`Could not connect to HTTP server: ${String(e)}`);
            }
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            if ((_a = response.headers.get('content-type')) === null || _a === void 0 ? void 0 : _a.includes('application/json')) {
                return (yield response.json());
            }
            return undefined;
        });
    }
}

class Earbud {
    constructor(bleModule, device, deviceService, deviceInfoService, batteryService, disconnectClean, client) {
        this.id = "";
        this.powerLineFrequency = 50; // Hz
        this.ledTurnedOn = true;
        this.DEVICE_COMMAND_CHARACTERISTIC = 'beffd56c-c915-48f5-930d-4c1feee0fcca';
        this.BATTERY_LEVEL_CHARACTERISTIC = '00002a19-0000-1000-8000-00805f9b34fb';
        this.EEG_MEASUREMENT_CHARACTERISTIC = 'beffd56c-c915-48f5-930d-4c1feee0fcc4';
        this.IMPEDANCE_MEASUREMENT_CHARACTERISTIC = 'beffd56c-c915-48f5-930d-4c1feee0fcc8';
        this.DEVICE_INFO_CHARACTERISTIC = 'beffd56c-c915-48f5-930d-4c1feee0fccb';
        this.DEVICE_HARDWARE_VERSION_CHARACTERISTIC = '00002a27-0000-1000-8000-00805f9b34fb';
        this.DEVICE_FIRMWARE_VERSION_CHARACTERISTIC = '00002a26-0000-1000-8000-00805f9b34fb';
        this.DEVICE_CONFIG_CHARACTERISTIC = 'beffd56c-c915-48f5-930d-4c1feee0fcc9';
        this.START_EEG_STREAM_COMMAND = 0x4d; // Letter `M`
        this.STOP_EEG_STREAM_COMMAND = 0x53; // Letter `S`
        this.START_IMPEDANCE_STREAM_COMMAND = 0x5a; // Letter `Z`
        this.STOP_IMPEDANCE_STREAM_COMMAND = 0x58; // Letter `X`
        this.RESTART_DEVICE_COMMAND = 0x52; // Letter `R`
        this.SET_FREQUENCY50_CONFIG = 'n0'; // Custom command to set the power line frequency to 50 Hz
        this.SET_FREQUENCY60_CONFIG = 'n1'; // Custom command to set the power line frequency to 60 Hz
        this.SET_DISABLE_LED_CONFIG = 'd0';
        this.SET_ENABLE_LED_CONFIG = 'd1';
        this.CURRENT_RECORDING_ID = 0;
        this.isListening = false;
        this.firstRun = false;
        this.packetTimestamp = new Date();
        this.packetIndex = 0;
        this.currentDeviceStatus = GuardianGlobalStatus.NOT_STREAMING;
        this.realtimeListener = undefined;
        this.ongoingExperimentRequest = false;
        this.disconnect = () => __awaiter(this, void 0, void 0, function* () {
            // TODO: Check here if recording is ongoing, if yes show modal. If accepted, stop recording first!
            this.disconnectClean();
            yield this.BleModule.disconnect(this.Device.deviceId).catch(() => {
                throw new Error('Could not disconnect from earbuds');
            });
            //this.client.socket?.close()
        });
        this.listenToSocketData = (callback) => {
            if (this.isListening)
                return;
            this.isListening = true;
            const lastSecondData = [];
            let newestTimestamp = 0;
            let init = true;
            this.realtimeListener = (e) => {
                if (init) {
                    newestTimestamp = Date.now();
                    init = false;
                }
                let data;
                if (this.subscription === StreamsTypes.FILTERED_EEG) {
                    data = e.filtered_eeg;
                }
                else if (this.subscription === StreamsTypes.RAW_EEG) {
                    data = e.raw_eeg;
                }
                if (data) {
                    for (let i = 0; i < data.length; i++) {
                        const newTimestamp = data[i].timestamp * 1000.0;
                        // fill in missing samples with null to indicate in plot
                        while (newTimestamp > newestTimestamp + 6) {
                            lastSecondData.push({
                                x: newestTimestamp + 4,
                                y: null
                            });
                            newestTimestamp += 4;
                        }
                        if (newTimestamp > newestTimestamp) {
                            lastSecondData.push({
                                x: data[i].timestamp * 1000,
                                y: data[i].ch1
                            });
                            newestTimestamp = newTimestamp;
                        }
                    }
                }
            };
            this.client.emitter.addListener('liveStreamInsights', this.realtimeListener);
            this.plotInterval = setInterval(() => {
                if (lastSecondData.length >= 33) {
                    // if more than 3s in buf but not plotted, jump back to newest
                    if (lastSecondData.length >= 750) {
                        callback(lastSecondData.splice(0, 750));
                    }
                    else {
                        callback(lastSecondData.splice(0, 33)); // catch up with most current samples
                    }
                }
            }, 100);
        };
        this.subscribeRealtimePredictions = (predictions, callback) => {
            this.client.subscribeRealtimePredictions(predictions, callback);
        };
        this.unsubscribeRealtimePredictions = () => {
            this.client.unsubscribeRealtimePredictions();
        };
        this.BleModule = bleModule;
        this.Device = device;
        this.DEVICE_SERVICE = deviceService;
        this.DEVICE_INFO_SERVICE = deviceInfoService;
        this.BATTERY_SERVICE = batteryService;
        //this.id = this.getDeviceID()
        this.disconnectClean = disconnectClean;
        this.client = client;
        this.subscription = StreamsTypes.FILTERED_EEG;
    }
    setCurrentDeviceStatus(status) {
        this.currentDeviceStatus = status;
    }
    getCurrentDeviceStatus() {
        return this.currentDeviceStatus;
    }
    getCurrentRecordingID() {
        return this.CURRENT_RECORDING_ID;
    }
    setFirstRun(set) {
        this.firstRun = set;
    }
    setLED(enable) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if (enable) {
                yield this.BleModule.writeWithoutResponse((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.DEVICE_SERVICE, this.DEVICE_CONFIG_CHARACTERISTIC, textToDataView(this.SET_ENABLE_LED_CONFIG)).catch(() => {
                    throw new Error('Could not enable LED on device');
                });
                this.ledTurnedOn = true;
            }
            else {
                yield this.BleModule.writeWithoutResponse((_b = this.Device) === null || _b === void 0 ? void 0 : _b.deviceId, this.DEVICE_SERVICE, this.DEVICE_CONFIG_CHARACTERISTIC, textToDataView(this.SET_DISABLE_LED_CONFIG)).catch(() => {
                    throw new Error('Could not disable LED on device');
                });
                this.ledTurnedOn = false;
            }
        });
    }
    getBatteryLevel() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const battery = yield this.BleModule.read((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.BATTERY_SERVICE, this.BATTERY_LEVEL_CHARACTERISTIC).catch(() => {
                throw new Error('Could not read battery level from device');
            });
            return battery.getUint8(0);
        });
    }
    getDeviceID() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const serialNumberDataView = yield this.BleModule.read((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.DEVICE_SERVICE, this.DEVICE_INFO_CHARACTERISTIC).catch(() => {
                throw new Error('Could not read device ID from device');
            });
            const decoder = new TextDecoder();
            let id = decoder.decode(serialNumberDataView);
            // Convert the format from 00:00:00:00:00:00 to 00-00-00-00-00-00
            id = id.split(':').join('-');
            // Remove the null character `\u0000` at the end of the string
            id = id.substring(0, id.length - 1);
            this.id = id;
            return this.id;
        });
    }
    getHardwareVersion() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const hardwareVersionDataView = yield this.BleModule.read((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.DEVICE_INFO_SERVICE, this.DEVICE_HARDWARE_VERSION_CHARACTERISTIC).catch(() => {
                throw new Error('Could not read hardware version from device');
            });
            const decoder = new TextDecoder();
            return decoder.decode(hardwareVersionDataView);
        });
    }
    getFirmwareVersion() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const firmwareVersionDataView = yield this.BleModule.read((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.DEVICE_INFO_SERVICE, this.DEVICE_FIRMWARE_VERSION_CHARACTERISTIC).catch(() => {
                throw new Error('Could not read firmware version from device');
            });
            const decoder = new TextDecoder();
            return decoder.decode(firmwareVersionDataView);
        });
    }
    startBatteryLevelStream(callback) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            yield this.BleModule.startNotifications((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.BATTERY_SERVICE, this.BATTERY_LEVEL_CHARACTERISTIC, (data) => {
                callback(data.getUint8(0));
                if (data.getUint8(0) == 10) {
                    throw new Error('Battery level is low');
                }
                if (data.getUint8(0) == 5) {
                    throw new Error('Battery level is critically low');
                }
            }).catch(() => {
                throw new Error('Could not start battery level stream from device');
            });
        });
    }
    stopBatteryLevelStream() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            yield this.BleModule.stopNotifications((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.BATTERY_SERVICE, this.BATTERY_LEVEL_CHARACTERISTIC).catch(() => {
                throw new Error('Could not stop battery level stream from device');
            });
        });
    }
    startEEGStream(initTimestamp) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            this.firstRun = true;
            this.client.deviceId = this.id; //TODO: make this clean
            const restClient = new RestClient();
            // Ensure the hardware version is synced
            const userInfo = yield restClient.getUserInfo();
            if (!userInfo.hardware_version) {
                const hardwareVersion = yield this.getHardwareVersion();
                yield restClient.uploadHardwareVersion({
                    hardware_version: hardwareVersion
                });
            }
            if (!this.CURRENT_RECORDING_ID) {
                const notstartedRecs = yield restClient.getRecordings(200, 'NOT_STARTED');
                if (((_a = notstartedRecs.items) === null || _a === void 0 ? void 0 : _a.length) > 0) {
                    notstartedRecs.items.map((rec) => {
                        void restClient.stopRecording(rec.recordingId);
                        //console.log('stopped not_started rec: ' + rec.recordingId)
                    });
                }
                const ongoingRecs = yield restClient.getRecordings(200, 'ONGOING');
                if (((_b = ongoingRecs.items) === null || _b === void 0 ? void 0 : _b.length) > 0) {
                    ongoingRecs.items.map((rec) => {
                        void restClient.stopRecording(rec.recordingId);
                        //console.log('stopped ongoing rec: ' + rec.recordingId)
                    });
                }
                this.CURRENT_RECORDING_ID = yield this.client.startNewRecording();
                //console.log(this.CURRENT_RECORDING_ID)
            }
            yield this.setLED(this.ledTurnedOn);
            yield this.BleModule.startNotifications((_c = this.Device) === null || _c === void 0 ? void 0 : _c.deviceId, this.DEVICE_SERVICE, this.EEG_MEASUREMENT_CHARACTERISTIC, (data) => {
                if (this.firstRun) {
                    this.firstRun = false;
                    this.packetTimestamp = initTimestamp || new Date();
                    this.packetIndex = data.getUint8(1); // set 1st packetIndex!
                }
                else {
                    const newPacketIndex = data.getUint8(1);
                    const multiplier = (newPacketIndex - this.packetIndex + 256) % 256;
                    this.packetTimestamp = new Date(this.packetTimestamp.getTime() + 80 * multiplier);
                    this.packetIndex = data.getUint8(1);
                    if (newPacketIndex === 255) {
                        this.packetIndex = -1;
                    }
                }
                void this.client.publishRawMeasurements(data, this.CURRENT_RECORDING_ID, this.packetTimestamp.getTime());
                //console.log(this.packetTimestamp.getTime())
            }).catch(() => {
                throw new Error('Could not subscribe to EEG data stream from device');
            });
            yield this.BleModule.writeWithoutResponse((_d = this.Device) === null || _d === void 0 ? void 0 : _d.deviceId, this.DEVICE_SERVICE, this.DEVICE_COMMAND_CHARACTERISTIC, numbersToDataView([this.START_EEG_STREAM_COMMAND])).catch(() => {
                throw new Error('Could not start EEG data stream from device');
            });
            this.setCurrentDeviceStatus(GuardianGlobalStatus.STREAMING_EEG);
            //console.log(this.getCurrentDeviceStatus())
        });
    }
    stopEEGStream(recording_id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            let stopOldRecording = false;
            if (recording_id) {
                stopOldRecording = true;
            }
            else {
                recording_id = this.CURRENT_RECORDING_ID;
            }
            this.CURRENT_RECORDING_ID = 0;
            if (!stopOldRecording) {
                this.stopListening();
                //await this.client.stopLiveStreamInsights() //TODO: timing issues?
                this.client.endOngoingRecording();
                //this.stopSendingEEGToCloud(recording_id, this.id)
                yield this.BleModule.stopNotifications((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.DEVICE_SERVICE, this.EEG_MEASUREMENT_CHARACTERISTIC).catch(() => {
                    throw new Error('Could not stop EEG subscription from device');
                });
                yield this.BleModule.writeWithoutResponse((_b = this.Device) === null || _b === void 0 ? void 0 : _b.deviceId, this.DEVICE_SERVICE, this.DEVICE_COMMAND_CHARACTERISTIC, numbersToDataView([this.STOP_EEG_STREAM_COMMAND])).catch(() => {
                    throw new Error('Could not stop EEG data stream from device');
                });
                this.firstRun = true; // from: this.stopSendingEEGToCloud
                this.setCurrentDeviceStatus(GuardianGlobalStatus.NOT_STREAMING);
            }
        });
    }
    stopListening() {
        if (this.isListening) {
            if (this.realtimeListener) {
                this.client.emitter.removeListener('liveStreamInsights', this.realtimeListener);
            }
            if (this.plotInterval) {
                clearInterval(this.plotInterval);
            }
            this.isListening = false;
        }
    }
    startImpedanceStream(callback) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            if (this.readImpedanceCallback !== undefined) {
                yield this.setLED(this.ledTurnedOn);
                // Set the frequency of the impedance stream
                yield this.BleModule.writeWithoutResponse((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.DEVICE_SERVICE, this.DEVICE_CONFIG_CHARACTERISTIC, this.powerLineFrequency === 50
                    ? textToDataView(this.SET_FREQUENCY50_CONFIG)
                    : textToDataView(this.SET_FREQUENCY60_CONFIG)).catch(() => {
                    throw new Error('Could not set the frequency of the impedance stream');
                });
                const deviceConfigDataView = yield this.BleModule.read((_b = this.Device) === null || _b === void 0 ? void 0 : _b.deviceId, this.DEVICE_SERVICE, this.DEVICE_CONFIG_CHARACTERISTIC).catch(() => {
                    throw new Error('Could not read the device config from device');
                });
                const decoder = new TextDecoder();
                const deviceConfig = decoder.decode(deviceConfigDataView);
                // check if deviceConfig contains the characters "n0" or "n1"
                if (deviceConfig.includes('n0') && this.powerLineFrequency === 50) {
                    // Start the impedance stream
                    yield this.BleModule.startNotifications((_c = this.Device) === null || _c === void 0 ? void 0 : _c.deviceId, this.DEVICE_SERVICE, this.IMPEDANCE_MEASUREMENT_CHARACTERISTIC, (data) => {
                        var _a;
                        //this.sendImpedanceToCloud()
                        (_a = this.readImpedanceCallback) === null || _a === void 0 ? void 0 : _a.call(this, Math.round(data.getUint32(0, true) / 1000)); // Convert Ohms to kOhms
                    }).catch(() => {
                        throw new Error('Could not start impedance stream from device');
                    });
                }
                if (deviceConfig.includes('n1') && this.powerLineFrequency === 60) {
                    // Start the impedance stream
                    yield this.BleModule.startNotifications((_d = this.Device) === null || _d === void 0 ? void 0 : _d.deviceId, this.DEVICE_SERVICE, this.IMPEDANCE_MEASUREMENT_CHARACTERISTIC, (data) => {
                        var _a;
                        //this.sendImpedanceToCloud()
                        (_a = this.readImpedanceCallback) === null || _a === void 0 ? void 0 : _a.call(this, Math.round(data.getUint32(0) / 1000)); // Convert Ohms to kOhms
                    }).catch(() => {
                        throw new Error('Could not start impedance stream from device');
                    });
                    this.setCurrentDeviceStatus(GuardianGlobalStatus.STREAMING_IMPEDANCE);
                }
                yield this.BleModule.writeWithoutResponse((_e = this.Device) === null || _e === void 0 ? void 0 : _e.deviceId, this.DEVICE_SERVICE, this.DEVICE_COMMAND_CHARACTERISTIC, numbersToDataView([this.START_IMPEDANCE_STREAM_COMMAND])).catch(() => {
                    throw new Error('Could not send start impedance stream command to device');
                });
            }
            else {
                this.readImpedanceCallback = callback;
                yield this.startImpedanceStream(callback);
            }
        });
    }
    stopImpedanceStream() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            yield this.BleModule.writeWithoutResponse((_a = this.Device) === null || _a === void 0 ? void 0 : _a.deviceId, this.DEVICE_SERVICE, this.DEVICE_COMMAND_CHARACTERISTIC, numbersToDataView([this.STOP_IMPEDANCE_STREAM_COMMAND])).catch(() => {
                throw new Error('Could not send stop impedance stream command to device');
            });
            this.readImpedanceCallback = undefined;
            //this.stopSendingImpedanceToCloud()
            this.CURRENT_RECORDING_ID = 0;
            yield this.BleModule.stopNotifications((_b = this.Device) === null || _b === void 0 ? void 0 : _b.deviceId, this.DEVICE_SERVICE, this.IMPEDANCE_MEASUREMENT_CHARACTERISTIC).catch(() => {
                throw new Error('Could not stop impedance stream from device');
            });
            this.setCurrentDeviceStatus(GuardianGlobalStatus.NOT_STREAMING);
        });
    }
    startRealtimeStream(streamType) {
        return __awaiter(this, void 0, void 0, function* () {
            this.subscription = streamType;
            this.client.subscribeLiveStreamInsights([streamType]);
            return Promise.resolve(); // just to maintain the method signature
        });
    }
    stopRealtimeStream() {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.client.stopLiveStreamInsights();
            this.stopListening();
        });
    }
}

var GuardianGlobalStatus;
(function (GuardianGlobalStatus) {
    GuardianGlobalStatus[GuardianGlobalStatus["STREAMING_EEG"] = 0] = "STREAMING_EEG";
    GuardianGlobalStatus[GuardianGlobalStatus["STREAMING_IMPEDANCE"] = 1] = "STREAMING_IMPEDANCE";
    GuardianGlobalStatus[GuardianGlobalStatus["NOT_STREAMING"] = 2] = "NOT_STREAMING";
})(GuardianGlobalStatus || (GuardianGlobalStatus = {}));
class Guardian {
    constructor(mockedBLEClient) {
        this.isRemoteDevice = false;
        this.onRemoteDeviceStatusChange = null;
        this.ConnectedEarbuds = null;
        this.deviceID = '';
        this.BATTERY_SERVICE = '0000180f-0000-1000-8000-00805f9b34fb';
        this.DEVICE_INFO_SERVICE = '0000180A-0000-1000-8000-00805f9b34fb';
        this.DEVICE_SERVICE = 'beffd56c-c915-48f5-930d-4c1feee0fcc3';
        this.BLE_RECONNECT_INTERVAL_MS = 480000; // try for 8min, after 10 cloud stops recording anyways
        this.cleanDisconnect = false;
        this.accidentallyDisconnected = false;
        this.connectionError = false;
        this.restClient = new RestClient();
        this.lastRecsKey = null;
        this.recordingFetchCount = 0;
        this.LOAD_RECS_NUM = 50;
        this.ongoingExperimentRequest = false;
        this.checkAuth = () => __awaiter(this, void 0, void 0, function* () {
            try {
                const r = yield this.restClient.getUserInfo();
                const ret = {
                    authenticated: false,
                    reason: ''
                };
                if (r.device_id) {
                    ret.authenticated = true;
                    this.deviceID = r.device_id;
                }
                return ret;
            }
            catch (error) {
                console.log(error);
                throw new Error('Could not connect to HTTP server');
            }
        });
        this.logout = () => __awaiter(this, void 0, void 0, function* () {
            yield logout();
        });
        this.getAllRecordings = () => __awaiter(this, void 0, void 0, function* () {
            const recs = yield this.restClient.getRecordings(this.LOAD_RECS_NUM);
            let compatRecs = this.getCompatRecs(recs);
            this.lastRecsKey = recs.lastEvaluatedKey;
            for (let i = 0; i < this.recordingFetchCount; i++) {
                compatRecs = compatRecs.concat(yield this.loadMoreRecordings(false));
            }
            return compatRecs;
        });
        this.loadMoreRecordings = (...args_1) => __awaiter(this, [...args_1], void 0, function* (inc = true) {
            if (!this.lastRecsKey)
                return [];
            const recs = yield this.restClient.getRecordings(this.LOAD_RECS_NUM, undefined, this.lastRecsKey);
            const compatRecs = this.getCompatRecs(recs);
            if (inc)
                this.recordingFetchCount++;
            this.lastRecsKey = recs.lastEvaluatedKey;
            return compatRecs;
        });
        this.getDeviceInfo = () => __awaiter(this, void 0, void 0, function* () {
            console.error('getDeviceInfo not implemented.');
            yield Promise.resolve(); // Dummy await to satisfy the async requirement
            return { durationInSeconds: 0 };
        });
        this.deleteRecording = (recordingID) => __awaiter(this, void 0, void 0, function* () {
            yield this.restClient.deleteRecording(recordingID);
        });
        this.downloadEEG = (recordingID) => __awaiter(this, void 0, void 0, function* () {
            const res = yield this.restClient.getDownloadRawRecordingData(recordingID, FileTypes.EEG);
            return res.url;
        });
        this.downloadIMU = (recordingID) => __awaiter(this, void 0, void 0, function* () {
            const res = yield this.restClient.getDownloadRawRecordingData(recordingID, FileTypes.IMU);
            return res.url;
        });
        this.requestQualityScore = (recordingID) => __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.getDownloadRawRecordingData(recordingID, FileTypes.QUALITY_SCORE);
        });
        this.requestGenerateReport = (recordingID, reportType) => __awaiter(this, void 0, void 0, function* () {
            const reportStatus = yield this.restClient.generateReport(recordingID, reportType);
            return reportStatus;
        });
        this.getReports = (recordingID) => __awaiter(this, void 0, void 0, function* () {
            return this.restClient.getReports(recordingID);
        });
        this.downloadReportById = (reportId, reportType) => __awaiter(this, void 0, void 0, function* () {
            const res = yield this.restClient.downloadReport(reportId, reportType);
            return res.reportUrl;
        });
        this.handleDisconnection = () => {
            var _a;
            this.isRemoteDevice = true;
            this.accidentallyDisconnected = !this.cleanDisconnect;
            (_a = this.onRemoteDeviceStatusChange) === null || _a === void 0 ? void 0 : _a.call(this);
            if (this.cleanDisconnect) {
                this.BleDevice = undefined;
            }
            else {
                void this.onAccidentalBluetoothDisconnect();
            }
        };
        this.disconnectClean = () => {
            this.cleanDisconnect = true; // Set to true so that the disconnect function knows that it was called by the user
        };
        // If the user passes in a mocked BLE client, use that instead of the Capacitor BLE client
        if (mockedBLEClient) {
            this.BleModule = mockedBLEClient;
        }
        else {
            this.BleModule = BleClient;
        }
    }
    startWebSocketClient() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.checkAuth();
                if (!this.websocketClient) {
                    this.websocketClient = new WebsocketClient(this.deviceID);
                }
            }
            catch (error) {
                console.error(error);
                throw new Error(String(error));
            }
        });
    }
    connectEarbuds() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.BleModule.initialize({ androidNeverForLocation: true });
            }
            catch (_a) {
                throw new Error('Web Bluetooth is not supported');
            }
            try {
                this.BleDevice = yield this.BleModule.requestDevice({
                    namePrefix: 'IGE', // "IGEB" for 2.1a, "IGE-XXXXXX" for 3.0a
                    optionalServices: [this.DEVICE_SERVICE, this.DEVICE_INFO_SERVICE, this.BATTERY_SERVICE]
                });
            }
            catch (_b) {
                throw new Error('No earbuds selected');
            }
            if (!this.BleDevice) {
                throw new Error('BleDevice is undefined after successful connection');
            }
            this.cleanDisconnect = false;
            try {
                yield this.connectBluetooth();
            }
            catch (error) {
                console.error(error);
                throw new Error('Failed to connect Bluetooth');
            }
            yield this.startWebSocketClient();
            if (!this.websocketClient) {
                throw new Error('WebSocket client not initialized');
            }
            this.ConnectedEarbuds = new Earbud(this.BleModule, this.BleDevice, this.DEVICE_SERVICE, this.DEVICE_INFO_SERVICE, this.BATTERY_SERVICE, this.disconnectClean, this.websocketClient);
            try {
                yield this.ConnectedEarbuds.getDeviceID();
            }
            catch (error) {
                console.error(error);
                throw new Error('Failed to get device ID from the earbuds');
            }
            const connectedId = this.ConnectedEarbuds.id;
            if (connectedId !== this.deviceID) {
                yield this.ConnectedEarbuds.disconnect();
                this.ConnectedEarbuds = null;
                throw new Error(`Your account is not associated with this device [${connectedId}].`);
            }
            return this.ConnectedEarbuds;
        });
    }
    stopRecording(recordingId) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.restClient.stopRecording(recordingId);
        });
    }
    getCompatRecs(recs) {
        return recs.items.map((recording) => {
            var _a, _b;
            const compatRec = {
                recordingID: recording.recordingId,
                startDeviceTimestamp: recording.recordingId,
                stopDeviceTimestamp: recording.endTimestamp,
                recordingStatus: recording.status,
                displayName: recording.displayName,
                createdAt: recording.recordingId,
                markers: ((_a = recording.markers) === null || _a === void 0 ? void 0 : _a.map((marker) => (Object.assign({ timestamp: marker.timestamp, event: marker.event }, marker.extra && { extra: marker.extra })))) || [],
                metadata: {
                    experimentName: (_b = recording.metadata) === null || _b === void 0 ? void 0 : _b.experimentName
                }
            };
            return compatRec;
        });
    }
    renameRecordingByRecordingId(recordingID, newDisplayName) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.restClient.updateRecordingDisplayName(recordingID, newDisplayName);
        });
    }
    onAccidentalBluetoothDisconnect() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            (_a = this.ConnectedEarbuds) === null || _a === void 0 ? void 0 : _a.setFirstRun(true);
            yield this.connectBluetooth();
        });
    }
    sendExperimentData(recordingID, experiment) {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.ongoingExperimentRequest) {
                return;
            }
            this.ongoingExperimentRequest = true;
            yield this.restClient.setRecordingExperimentResults(recordingID, experiment);
            this.ongoingExperimentRequest = false;
        });
    }
    connectBluetooth() {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.BleDevice)
                return;
            try {
                yield this.connectToDevice();
                yield this.handleConnectionSuccess();
            }
            catch (e) {
                this.handleConnectionFailure(e);
            }
        });
    }
    connectToDevice() {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.BleDevice)
                return;
            yield this.BleModule.connect(this.BleDevice.deviceId, this.handleDisconnection, {
                timeout: this.BLE_RECONNECT_INTERVAL_MS
            });
        });
    }
    handleConnectionSuccess() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d;
            this.isRemoteDevice = false;
            (_a = this.onRemoteDeviceStatusChange) === null || _a === void 0 ? void 0 : _a.call(this);
            if (this.accidentallyDisconnected) {
                this.accidentallyDisconnected = false;
            }
            const currentStatus = (_b = this.ConnectedEarbuds) === null || _b === void 0 ? void 0 : _b.getCurrentDeviceStatus();
            if (currentStatus === GuardianGlobalStatus.STREAMING_EEG) {
                yield ((_c = this.ConnectedEarbuds) === null || _c === void 0 ? void 0 : _c.startEEGStream());
            }
            else if (currentStatus === GuardianGlobalStatus.STREAMING_IMPEDANCE) {
                yield ((_d = this.ConnectedEarbuds) === null || _d === void 0 ? void 0 : _d.startImpedanceStream());
            }
        });
    }
    handleConnectionFailure(error) {
        var _a;
        this.isRemoteDevice = true;
        this.connectionError = true;
        (_a = this.onRemoteDeviceStatusChange) === null || _a === void 0 ? void 0 : _a.call(this);
        console.log(error);
    }
    startListeningReportStatus(listener) {
        this.startWebSocketClient()
            .then(() => {
            if (!this.websocketClient) {
                throw new Error('WebSocket client not initialized');
            }
            this.websocketClient.startListeningToAsyncReportNotifications(listener);
        })
            .catch((error) => {
            throw new Error(String(error));
        });
    }
    stopListeningReportStatus() {
        if (!this.websocketClient) {
            return;
        }
        this.websocketClient.stopListeningToAsyncReportNotifications();
    }
    startListeningQsReportStatus(listener) {
        this.startWebSocketClient()
            .then(() => {
            if (!this.websocketClient) {
                throw new Error('WebSocket client not initialized');
            }
            this.websocketClient.startListeningToAsyncQSReportNotifications(listener);
        })
            .catch((error) => {
            throw new Error(String(error));
        });
    }
    stopListeningQsReportStatus() {
        if (!this.websocketClient) {
            return;
        }
        this.websocketClient.stopListeningToAsyncQSReportNotifications();
    }
    setTutorialCompleted(completed) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.restClient.setTutorialCompleted(completed);
        });
    }
    getUserProfile() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.getUserProfile();
        });
    }
    generateBrainImage(recordingId, calmScore) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.generateBrainImage(recordingId, calmScore);
        });
    }
    getCurrentRecordingId() {
        var _a;
        return (_a = this.websocketClient) === null || _a === void 0 ? void 0 : _a.recordingId;
    }
    startListeningBrainImageGenResult(listener) {
        this.startWebSocketClient()
            .then(() => {
            if (!this.websocketClient) {
                throw new Error('WebSocket client not initialized');
            }
            this.websocketClient.startListeningBrainImageGenResult(listener);
        })
            .catch((error) => {
            throw new Error(String(error));
        });
    }
    stopListeningBrainImageGenResult() {
        if (!this.websocketClient) {
            return;
        }
        this.websocketClient.stopListeningBrainImageGenResult();
    }
    // Music-related methods
    getPlaylists() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.getPlaylists();
        });
    }
    addToPlaylist(playlistId, trackId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.addToPlaylist(playlistId, trackId);
        });
    }
    removeFromPlaylist(playlistId, trackId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.removeFromPlaylist(playlistId, trackId);
        });
    }
    createPlaylist(playlistName) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.createPlaylist({ name: playlistName });
        });
    }
    deletePlaylist(playlistId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.deletePlaylist(playlistId);
        });
    }
    downloadSong(url) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Use plain fetch for external URLs (presigned URLs)
                const response = yield fetch(url, {
                    method: 'GET'
                });
                if (!response.ok) {
                    throw new Error(`Download failed: ${response.status}`);
                }
                const blob = yield response.blob();
                return URL.createObjectURL(blob);
            }
            catch (error) {
                throw new Error(`Failed to download song: ${String(error)}`);
            }
        });
    }
    uploadSound(file, playlistId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.restClient.uploadSound(file, playlistId);
        });
    }
    ensureHardwareVersionSynced() {
        return __awaiter(this, void 0, void 0, function* () {
            const userInfo = yield this.restClient.getUserInfo();
            if (userInfo.hardware_version) {
                return;
            }
            if (!this.ConnectedEarbuds) {
                throw new Error('Earbuds not connected. Cannot retrieve hardware version.');
            }
            const hardwareVersion = yield this.ConnectedEarbuds.getHardwareVersion();
            const success = yield this.restClient.uploadHardwareVersion({
                hardware_version: hardwareVersion
            });
            if (!success) {
                throw new Error('Failed to upload hardware version to the Cloud');
            }
        });
    }
}

var RealtimePredictions;
(function (RealtimePredictions) {
    RealtimePredictions["FFT"] = "FFT";
    RealtimePredictions["JAW_CLENCH"] = "JAW_CLENCH";
    RealtimePredictions["BIN_HEOG"] = "BIN_HEOG";
    RealtimePredictions["QUALITY_SCORE"] = "QUALITY_SCORE";
    RealtimePredictions["CALM_SCORE"] = "CALM_SCORE";
})(RealtimePredictions || (RealtimePredictions = {}));

var BatteryLevel;
(function (BatteryLevel) {
    BatteryLevel[BatteryLevel["HALF_USED"] = 40] = "HALF_USED";
    BatteryLevel[BatteryLevel["NEARLY_EMPTY"] = 20] = "NEARLY_EMPTY";
    BatteryLevel[BatteryLevel["NOT_AVAILABLE"] = 0] = "NOT_AVAILABLE";
})(BatteryLevel || (BatteryLevel = {}));
var ActionType;
(function (ActionType) {
    ActionType["DEFAULT"] = "default";
    ActionType["SUBMIT"] = "submit";
    ActionType["DESTRUCTIVE"] = "destructive";
    ActionType["TRANSPARENT"] = "transparent";
    ActionType["TOGGLE"] = "toggle";
    ActionType["SMALL_CHART_CONTROL"] = "small-chart-control";
})(ActionType || (ActionType = {}));
var ReportStatus;
(function (ReportStatus) {
    ReportStatus["DONE"] = "Done";
    ReportStatus["IN_PROCESS"] = "Generation in process";
    ReportStatus["NOT_IN_PROCESS"] = "Generation not in process";
    ReportStatus["INVALID"] = "Sleep report cannot be produced for this recording";
    ReportStatus["REPORT_FAILED"] = "Sleep report failed but has been requested again";
    ReportStatus["TOO_SHORT"] = "Recording is too short";
})(ReportStatus || (ReportStatus = {}));
var RoutePage;
(function (RoutePage) {
    RoutePage["LOGIN"] = "login";
    RoutePage["DASHBOARD"] = "dashboard";
    RoutePage["STREAMING"] = "streaming";
    RoutePage["EXPERIMENTS"] = "experiments";
})(RoutePage || (RoutePage = {}));
var ExperimentType;
(function (ExperimentType) {
    ExperimentType["RESTING_STATE"] = "Resting State";
    ExperimentType["EYES_OPEN"] = "Eyes Open";
    ExperimentType["MUSIC"] = "Music";
})(ExperimentType || (ExperimentType = {}));
var ExperimentState;
(function (ExperimentState) {
    ExperimentState["TIME_CONFIG"] = "Time Configuration";
    ExperimentState["CONFIGURATION_CONFIRMATION"] = "Configuration Confirmation";
    ExperimentState["RECORDING_COUNTDOWN"] = "Recording Countdown";
    ExperimentState["RECORDING_FIRST"] = "Recording First";
    ExperimentState["RECORDING_SECOND"] = "Recording Second";
    ExperimentState["FINISHED"] = "Finished";
    ExperimentState["CANCELLED"] = "Cancelled";
})(ExperimentState || (ExperimentState = {}));
var ExperimentMarkerType;
(function (ExperimentMarkerType) {
    ExperimentMarkerType["EYES_CLOSED"] = "eyes closed";
    ExperimentMarkerType["EYES_OPEN"] = "eyes open";
    ExperimentMarkerType["EXPERIMENT_COMPLETED"] = "experiment completed";
    ExperimentMarkerType["EXPERIMENT_CANCELLED"] = "experiment stopped";
    ExperimentMarkerType["EXPERIMENT_RESTING_STATE"] = "resting state";
    // Music player specific markers
    ExperimentMarkerType["MUSIC_JAW_CLENCH"] = "music jaw clench";
    ExperimentMarkerType["MUSIC_EYE_LEFT"] = "music eye left";
    ExperimentMarkerType["MUSIC_EYE_RIGHT"] = "music eye right";
})(ExperimentMarkerType || (ExperimentMarkerType = {}));
var ExperimentName;
(function (ExperimentName) {
    ExperimentName["SLEEP"] = "sleep";
    ExperimentName["EOEC"] = "eoec";
    ExperimentName["NAP"] = "nap";
    ExperimentName["MUSIC"] = "music";
})(ExperimentName || (ExperimentName = {}));
var ExperimentComfort;
(function (ExperimentComfort) {
    ExperimentComfort["POOR"] = "poor";
    ExperimentComfort["GOOD"] = "good";
    ExperimentComfort["EXCELLENT"] = "excellent";
})(ExperimentComfort || (ExperimentComfort = {}));
var RecordingStatus;
(function (RecordingStatus) {
    RecordingStatus["ONGOING"] = "ONGOING";
    RecordingStatus["PROCESSING"] = "PROCESSING";
    RecordingStatus["FAILED"] = "FAILED";
    RecordingStatus["COMPLETED"] = "COMPLETED";
    RecordingStatus["NOT_STARTED"] = "NOT_STARTED";
})(RecordingStatus || (RecordingStatus = {}));

export { AsyncReportStatusType, Earbud, EndOngoingRecording, ExperimentMarkerType, ExperimentName, Guardian, GuardianGlobalStatus, HeogDirection, PublishRawMeasurements, RealtimePredictions, RecordingStatus$1 as RecordingStatus, ReportGenerationStatus, ReportTypes, StartNewRecording, StreamType, StreamsTypes, SubscribeRealtimePredictions, UnsubscribeRealtimePredictions, WSEventType, subscribeLiveStreamInsights };
