// src/types.ts

export type RooMode = 'Code' | 'Architect' | 'Debug' | 'Ask';

export interface BatchTask {
    id: string;
    prompt: string;
    mode: RooMode;
}

export interface IpcTaskPayload {
    autoApprove: boolean; // IL FLAG CR