export interface CKEditor4Instance {
  getData(): string;
  setData(data: string, callback?: () => void): void;
  on(event: string, handler: (...args: unknown[]) => void): void;
  destroy(noUpdate?: boolean): void;
  setReadOnly(readOnly: boolean): void;
  focus(): void;
  updateElement(): void;
}

export interface CKEditor4Config {
  versionCheck?: boolean;
  height?: number;
  toolbar?: Array<{ name: string; items: string[] } | string>;
  removePlugins?: string;
  resizeEnabled?: boolean;
  enterMode?: number;
  shiftEnterMode?: number;
  on?: {
    instanceReady?: (event: { editor: CKEditor4Instance }) => void;
  };
  [key: string]: unknown;
}

export interface CKEditor4Static {
  replace(
    element: HTMLTextAreaElement | string,
    config?: CKEditor4Config,
  ): CKEditor4Instance;
  instances: Record<string, CKEditor4Instance>;
}

declare global {
  interface Window {
    CKEDITOR?: CKEditor4Static;
  }
}
