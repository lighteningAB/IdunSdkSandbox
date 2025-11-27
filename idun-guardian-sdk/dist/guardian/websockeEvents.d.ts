import { RecordingStatus } from "./restmodels";
import { RealtimePredictions } from "../utils/types";
export interface EventMap {
    "liveStreamInsights": [data: ClientLiveInsights];
    "realtimePredictionsResponse": [data: RealtimePredictionsResponse];
    "clientError": [data: WSClientError];
    "recordingUpdate": [data: RecordingUpdateNotification];
    "asyncReportNotification": [data: AsyncReportStatusNotification];
    "asyncQSReportNotification": [data: AsyncQSReportStatusNotification];
    "brainImageGenResult": [data: BrainImageGenResultNotification];
}
export declare enum WSEventType {
    LIVE_STREAM_INSIGHTS = "liveStreamInsights",
    CLIENT_ERROR = "clientError",
    RECORDING_UPDATE = "recordingUpdate",
    REALTIME_PREDICTIONS_RESPONSE = "realtimePredictionsResponse",
    ASYNC_REPORT_NOTIFICATION = "asyncReportNotification",
    ASYNC_QS_REPORT_NOTIFICATION = "asyncQSReportNotification",
    BRAIN_IMAGE_GEN_RESULT = "brainImageGenResult"
}
export declare enum AsyncReportStatusType {
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED"
}
export declare enum HeogDirection {
    LEFT = -1,
    RIGHT = 1
}
export type Eeg = {
    timestamp: number;
    ch1: number;
};
export type Imu = {
    timestamp: number;
    acc_x: number;
    acc_y: number;
    acc_z: number;
    magn_x: number;
    magn_y: number;
    magn_z: number;
    gyro_x: number;
    gyro_y: number;
    gyro_z: number;
};
export type ClientNotification = {
    idunId: string;
    deviceId: string;
    readonly action: WSEventType;
};
export type ClientLiveInsights = ClientNotification & {
    readonly action: WSEventType.LIVE_STREAM_INSIGHTS;
    sequence?: number;
    raw_eeg?: Eeg[];
    filtered_eeg?: Eeg[];
    imu?: Imu[];
    recordingId?: string;
};
export type WSClientError = ClientNotification & {
    readonly action: WSEventType.CLIENT_ERROR;
    message: string;
};
export type RecordingUpdateNotification = ClientNotification & {
    readonly action: WSEventType.RECORDING_UPDATE;
    recordingId: string;
    status: RecordingStatus;
    timestamp: number;
};
export type AsyncReportStatusNotification = ClientNotification & {
    readonly action: WSEventType.ASYNC_REPORT_NOTIFICATION;
    reportId: string;
    recordingId: number;
    status: AsyncReportStatusType;
    error: string;
    progress: number;
};
export type AsyncQSReportStatusNotification = ClientNotification & {
    readonly action: WSEventType.ASYNC_QS_REPORT_NOTIFICATION;
    recordingId: number;
    url: string;
    status: AsyncReportStatusType;
};
export type RealtimePredictionsResponse = ClientNotification & {
    readonly action: WSEventType.REALTIME_PREDICTIONS_RESPONSE;
    idunId: string;
    partitioningKey: string;
    predictionType: RealtimePredictions;
};
export type BinHeogWSNotification = RealtimePredictionsResponse & {
    predictionType: RealtimePredictions.BIN_HEOG;
    result: {
        heog: HeogDirection;
        timestamp: number;
    };
};
export type FFTWSNotification = RealtimePredictionsResponse & {
    predictionType: RealtimePredictions.FFT;
    result: {
        timestamp: number;
        "z-scores": Array<{
            Alpha: number;
            Beta: number;
            Delta: number;
            Gamma: number;
            Sigma: number;
            Theta: number;
        }>;
        length: number;
    };
};
export type JawClenchWSNotification = RealtimePredictionsResponse & {
    predictionType: RealtimePredictions.JAW_CLENCH;
    result: {
        result: number;
        timestamp: number;
    };
};
export type QualityScoreWSNotification = RealtimePredictionsResponse & {
    predictionType: RealtimePredictions.QUALITY_SCORE;
    result: {
        quality_score: number;
        timestamp: number;
    };
};
export type CalmScoreWSNotification = RealtimePredictionsResponse & {
    predictionType: RealtimePredictions.CALM_SCORE;
    result: {
        timestamp: number;
        relaxation_index: number | null;
        relaxation_index_display: number | null;
        relaxation_detected: number;
    };
};
export type BrainImageGenResultNotification = ClientNotification & {
    readonly action: WSEventType.BRAIN_IMAGE_GEN_RESULT;
    imageUrl?: string;
    error?: string;
};
