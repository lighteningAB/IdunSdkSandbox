import { ExperimentMarkerType, ExperimentName, RecordingStatus } from './enums';
export type ChartData = {
    x: number;
    y: number | null;
};
export type SocketEEGData = {
    deviceID: string;
    bp_filter_eeg: {
        ch1: Array<number>;
        timestamp: Array<number>;
    };
};
export type DownloadURL = {
    url: string;
};
export type ExperimentMarker = {
    timestamp: number;
    event: ExperimentMarkerType;
    extra?: Record<string, unknown>;
};
export type Experiment = {
    experiment_name: ExperimentName;
    markers?: Array<ExperimentMarker>;
};
export type BrainImageGenerate = {
    calmScore: number;
    recordingId: number;
};
export type RecordingMetadataResponse = {
    experimentName: ExperimentName;
};
export type RecordingItem = {
    recordingID: number;
    startDeviceTimestamp?: number;
    stopDeviceTimestamp?: number;
    recordingStatus: RecordingStatus;
    experimentType?: string;
    timeCounter?: boolean;
    displayName?: string;
    createdAt: number;
    metadata?: RecordingMetadataResponse;
    markers?: Array<ExperimentMarker>;
};
export declare enum RealtimePredictions {
    FFT = "FFT",
    JAW_CLENCH = "JAW_CLENCH",
    BIN_HEOG = "BIN_HEOG",
    QUALITY_SCORE = "QUALITY_SCORE",
    CALM_SCORE = "CALM_SCORE"
}
export type CreatePlaylistRequest = {
    name: string;
};
export type SaveTrackRequest = {
    playlistId: string;
    trackName: string;
};
export type SaveTrackResponse = {
    trackId: string;
};
export type UploadTrackPresignedUrlRequest = {
    filename: string;
    contentType: string;
    trackId: string;
};
export type UploadTrackPresignedUrlResponse = {
    url: string;
    method: string;
    headers: Record<string, string>;
    key: string;
    filename: string;
};
export type UploadSoundRequest = {
    playlistId: string;
    filename: string;
    fileSize: number;
    contentType: 'audio/mpeg' | 'audio/mp3';
};
export type UploadSoundResponse = {
    success: boolean;
    trackId: string;
    presignedUrl: string;
    message: string;
};
