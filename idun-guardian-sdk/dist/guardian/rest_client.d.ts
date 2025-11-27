import { BrainImageGenerate, Experiment, CreatePlaylistRequest } from '../utils/types';
import { PaginationResult, Recording, ReportResponse, AsyncReportResponse, UpdateRecNameReq, UploadHardwareVersionRequest, UserInfoResponse, ReportStatusResponse, GetReportsResponse, RawRecordingDataResponse, UserProfile, PlaylistWithTracks } from './restmodels';
export declare enum FileTypes {
    EEG = "EEG",
    IMU = "IMU",
    IMPEDANCE = "IMPEDANCE",
    QUALITY_SCORE = "QUALITY_SCORE"
}
export declare enum ReportTypes {
    DAYTIME = "daytime-report",
    SLEEP = "sleep-report"
}
export default class RestClient {
    updateRecordingDisplayName(recordingId: number, newName: string): Promise<UpdateRecNameReq>;
    getRecordings(limit?: number, status?: string, page_index?: string): Promise<PaginationResult<Recording>>;
    stopRecording(recordingId: number): Promise<void>;
    deleteRecording(recordingId: number): Promise<void>;
    getUserInfo(): Promise<UserInfoResponse>;
    getUserProfile(): Promise<UserProfile>;
    getDownloadRawRecordingData(recordingId: number, filetype: FileTypes): Promise<RawRecordingDataResponse>;
    generateReport(recordingId: number, reporttype: ReportTypes): Promise<ReportStatusResponse>;
    getReport(recordingId: number, reporttype: ReportTypes): Promise<ReportResponse>;
    downloadReport(reportId: string, reporttype: ReportTypes): Promise<AsyncReportResponse>;
    setRecordingExperimentResults(recordingId: number, experiment: Experiment): Promise<void>;
    getReports(recordingId: number): Promise<GetReportsResponse>;
    setTutorialCompleted(completed: boolean): Promise<void>;
    generateBrainImage(recordingId: number, calmScore: number): Promise<BrainImageGenerate>;
    uploadHardwareVersion(request: UploadHardwareVersionRequest): Promise<boolean>;
    getPlaylists(): Promise<PlaylistWithTracks[]>;
    addToPlaylist(playlistId: string, trackId: string): Promise<void>;
    removeFromPlaylist(playlistId: string, trackId: string): Promise<void>;
    createPlaylist(request: CreatePlaylistRequest): Promise<PlaylistWithTracks>;
    deletePlaylist(playlistId: string): Promise<void>;
    uploadSound(file: File, playlistId: string): Promise<{
        success: boolean;
        trackId: string;
        message: string;
    }>;
    private get;
    private delete;
    private post;
}
