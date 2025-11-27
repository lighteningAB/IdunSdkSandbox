import { RealtimePredictions } from "../utils/types";
export declare enum StreamsTypes {
    FILTERED_EEG = "FILTERED_EEG",
    RAW_EEG = "RAW_EEG"
}
declare abstract class BaseMessage {
    readonly platform: string;
    readonly version: 1;
}
export interface WebSocketMessage {
    version: number;
    platform: string;
    action: string;
    deviceId: string;
}
export declare class StartNewRecording extends BaseMessage implements WebSocketMessage {
    readonly action = "startNewRecording";
    readonly deviceId: string;
    readonly deviceTs: number;
    constructor(deviceId: string, deviceTs: number);
}
export declare class EndOngoingRecording extends BaseMessage implements WebSocketMessage {
    readonly action = "endOngoingRecording";
    readonly deviceId: string;
    readonly deviceTs: number;
    readonly recordingId: number;
    constructor(deviceId: string, deviceTs: number, recordingId: number);
}
export declare class PublishRawMeasurements extends BaseMessage implements WebSocketMessage {
    readonly action = "publishRawMeasurements";
    readonly deviceId: string;
    readonly deviceTs: number;
    readonly event: string;
    readonly recordingId: number;
    constructor(deviceId: string, deviceTs: number, event: string, recordingId: number);
}
export declare class subscribeLiveStreamInsights extends BaseMessage implements WebSocketMessage {
    readonly action = "subscribeLiveStreamInsights";
    readonly deviceId: string;
    readonly deviceTs: number;
    readonly recordingId: number;
    readonly streamsTypes: StreamsTypes[];
    constructor(deviceId: string, deviceTs: number, recordingId: number, streamsTypes: StreamsTypes[]);
}
export declare class SubscribeRealtimePredictions extends BaseMessage implements WebSocketMessage {
    readonly action: string;
    readonly deviceId: string;
    readonly deviceTs: number;
    readonly recordingId: number;
    readonly predictions: RealtimePredictions[];
    constructor(deviceId: string, deviceTs: number, recordingId: number, predictions: RealtimePredictions[]);
}
export declare class UnsubscribeRealtimePredictions extends BaseMessage implements WebSocketMessage {
    readonly action: string;
    readonly deviceId: string;
    readonly deviceTs: number;
    constructor(deviceId: string, deviceTs: number);
}
export {};
