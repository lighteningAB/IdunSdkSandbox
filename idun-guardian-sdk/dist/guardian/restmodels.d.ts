import { AsyncReportStatusType } from "./websockeEvents";
export type UserInfoResponse = {
    idun_id: string;
    device_id: string;
    hardware_version?: string;
};
export type FeatureFlags = {
    realtimePredictions: boolean;
};
export type UserProfile = {
    username: string;
    isHTSTutorialCompleted: boolean;
    apiKeys: string[];
    featureFlags: FeatureFlags;
};
export declare enum ReportGenerationStatus {
    READY = "READY",
    IN_PROGRESS = "IN_PROGRESS"
}
export type ReportResponse = {
    status: ReportGenerationStatus;
    url: string;
};
export type RawRecordingDataResponse = {
    status: AsyncReportStatusType;
    url: string;
};
export type AsyncReportResponse = {
    id: string;
    status: AsyncReportStatusType;
    reportUrl: string;
    reportResultUrl: string;
};
export type PaginationResult<T> = {
    items: T[];
    lastEvaluatedKey: string;
};
export type Recording = {
    idunIdDeviceId: string;
    recordingId: number;
    status: RecordingStatus;
    endTimestamp: number;
    insightsSubscriptions: StreamType[];
    displayName: string;
    lastReceivedSampleTs: number;
    tags: string[];
    markers: Marker[];
    metadata: Metadata;
};
export declare enum RecordingStatus {
    NOT_STARTED = "NOT_STARTED",
    ONGOING = "ONGOING",
    PROCESSING = "PROCESSING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED"
}
export declare enum StreamType {
    RAW_EEG = "RAW_EEG",
    FILTERED_EEG = "FILTERED_EEG",
    IMU = "IMU"
}
export type Marker = {
    timestamp: number;
    event: string;
    extra?: Record<string, unknown>;
};
export type Metadata = {
    experimentName: string;
};
export type QueryParams = {
    pageSize: number;
    status?: string;
    lastEvaluatedKey?: string;
};
export type UpdateRecNameReq = {
    displayName: string;
};
export type UploadHardwareVersionRequest = {
    hardware_version: string;
};
export type TokenResponse = {
    access_token: string;
    id_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
};
export type ReportStatusResponse = {
    userIdDeviceIdReportType?: string;
    idunId: string;
    deviceId: string;
    recordingId: number;
    reportId: string;
    status: AsyncReportStatusType;
    error: string | null;
    progress: number;
};
export type GetReportsResponse = {
    reports: ReportStatusResponse[];
};
export type Track = {
    id: string;
    presignedUrl: string;
    filename: string;
};
export type PlaylistWithTracks = {
    name: string;
    id: string;
    tracks: Track[];
    favorite: boolean;
};
