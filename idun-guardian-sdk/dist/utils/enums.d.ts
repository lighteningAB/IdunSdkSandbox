export declare enum BatteryLevel {
    HALF_USED = 40,
    NEARLY_EMPTY = 20,
    NOT_AVAILABLE = 0
}
export declare enum ActionType {
    DEFAULT = "default",
    SUBMIT = "submit",
    DESTRUCTIVE = "destructive",
    TRANSPARENT = "transparent",
    TOGGLE = "toggle",
    SMALL_CHART_CONTROL = "small-chart-control"
}
export declare enum ReportStatus {
    DONE = "Done",
    IN_PROCESS = "Generation in process",
    NOT_IN_PROCESS = "Generation not in process",
    INVALID = "Sleep report cannot be produced for this recording",
    REPORT_FAILED = "Sleep report failed but has been requested again",
    TOO_SHORT = "Recording is too short"
}
export declare enum RoutePage {
    LOGIN = "login",
    DASHBOARD = "dashboard",
    STREAMING = "streaming",
    EXPERIMENTS = "experiments"
}
export declare enum ExperimentType {
    RESTING_STATE = "Resting State",
    EYES_OPEN = "Eyes Open",
    MUSIC = "Music"
}
export declare enum ExperimentState {
    TIME_CONFIG = "Time Configuration",
    CONFIGURATION_CONFIRMATION = "Configuration Confirmation",
    RECORDING_COUNTDOWN = "Recording Countdown",
    RECORDING_FIRST = "Recording First",
    RECORDING_SECOND = "Recording Second",
    FINISHED = "Finished",
    CANCELLED = "Cancelled"
}
export declare enum ExperimentMarkerType {
    EYES_CLOSED = "eyes closed",
    EYES_OPEN = "eyes open",
    EXPERIMENT_COMPLETED = "experiment completed",
    EXPERIMENT_CANCELLED = "experiment stopped",
    EXPERIMENT_RESTING_STATE = "resting state",
    MUSIC_JAW_CLENCH = "music jaw clench",
    MUSIC_EYE_LEFT = "music eye left",
    MUSIC_EYE_RIGHT = "music eye right"
}
export declare enum ExperimentName {
    SLEEP = "sleep",
    EOEC = "eoec",
    NAP = "nap",
    MUSIC = "music"
}
export declare enum ExperimentComfort {
    POOR = "poor",
    GOOD = "good",
    EXCELLENT = "excellent"
}
export declare enum RecordingStatus {
    ONGOING = "ONGOING",
    PROCESSING = "PROCESSING",
    FAILED = "FAILED",
    COMPLETED = "COMPLETED",
    NOT_STARTED = "NOT_STARTED"
}
