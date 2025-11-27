import { BleClientInterface } from '@capacitor-community/bluetooth-le/dist/esm/bleClient';
import { BrainImageGenerate, Experiment, RecordingItem } from '../utils/types';
import { Earbud } from './Earbud';
import { ReportTypes } from './rest_client';
import { PlaylistWithTracks, RawRecordingDataResponse, ReportStatusResponse, UserProfile } from './restmodels';
import { AsyncQSReportStatusNotification, AsyncReportStatusNotification, BrainImageGenResultNotification } from './websockeEvents';
export declare enum GuardianGlobalStatus {
    'STREAMING_EEG' = 0,
    'STREAMING_IMPEDANCE' = 1,
    'NOT_STREAMING' = 2
}
export declare class Guardian {
    isRemoteDevice: boolean;
    onRemoteDeviceStatusChange: (() => void) | null;
    ConnectedEarbuds: Earbud | null;
    deviceID: string;
    private readonly BATTERY_SERVICE;
    private readonly DEVICE_INFO_SERVICE;
    private readonly DEVICE_SERVICE;
    private readonly BLE_RECONNECT_INTERVAL_MS;
    private BleModule;
    private BleDevice;
    private cleanDisconnect;
    accidentallyDisconnected: boolean;
    connectionError: boolean;
    private restClient;
    private lastRecsKey;
    private recordingFetchCount;
    private websocketClient;
    private readonly LOAD_RECS_NUM;
    private ongoingExperimentRequest;
    constructor(mockedBLEClient?: BleClientInterface);
    startWebSocketClient(): Promise<void>;
    connectEarbuds(): Promise<Earbud>;
    checkAuth: () => Promise<{
        authenticated: boolean;
        reason: string;
    }>;
    logout: () => Promise<void>;
    stopRecording(recordingId: number): Promise<void>;
    getAllRecordings: () => Promise<RecordingItem[]>;
    loadMoreRecordings: (inc?: boolean) => Promise<RecordingItem[]>;
    private getCompatRecs;
    getDeviceInfo: () => Promise<{
        durationInSeconds: number;
    }>;
    deleteRecording: (recordingID: number) => Promise<void>;
    renameRecordingByRecordingId(recordingID: number, newDisplayName: string): Promise<void>;
    downloadEEG: (recordingID: number) => Promise<string>;
    downloadIMU: (recordingID: number) => Promise<string>;
    requestQualityScore: (recordingID: number) => Promise<RawRecordingDataResponse>;
    requestGenerateReport: (recordingID: number, reportType: ReportTypes) => Promise<ReportStatusResponse>;
    getReports: (recordingID: number) => Promise<import("./restmodels").GetReportsResponse>;
    downloadReportById: (reportId: string, reportType: ReportTypes) => Promise<string>;
    private onAccidentalBluetoothDisconnect;
    sendExperimentData(recordingID: number, experiment: Experiment): Promise<void>;
    private connectBluetooth;
    private connectToDevice;
    private handleDisconnection;
    private handleConnectionSuccess;
    private handleConnectionFailure;
    private disconnectClean;
    startListeningReportStatus(listener: (message: AsyncReportStatusNotification) => void): void;
    stopListeningReportStatus(): void;
    startListeningQsReportStatus(listener: (message: AsyncQSReportStatusNotification) => void): void;
    stopListeningQsReportStatus(): void;
    setTutorialCompleted(completed: boolean): Promise<void>;
    getUserProfile(): Promise<UserProfile>;
    generateBrainImage(recordingId: number, calmScore: number): Promise<BrainImageGenerate>;
    getCurrentRecordingId(): number | undefined;
    startListeningBrainImageGenResult(listener: (message: BrainImageGenResultNotification) => void): void;
    stopListeningBrainImageGenResult(): void;
    getPlaylists(): Promise<PlaylistWithTracks[]>;
    addToPlaylist(playlistId: string, trackId: string): Promise<void>;
    removeFromPlaylist(playlistId: string, trackId: string): Promise<void>;
    createPlaylist(playlistName: string): Promise<PlaylistWithTracks>;
    deletePlaylist(playlistId: string): Promise<void>;
    downloadSong(url: string): Promise<string>;
    uploadSound(file: File, playlistId: string): Promise<{
        success: boolean;
        trackId: string;
        message: string;
    }>;
    ensureHardwareVersionSynced(): Promise<void>;
}
