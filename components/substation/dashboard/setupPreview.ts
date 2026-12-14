export type SetupPreviewProgress = 1 | 2 | 3 | 4 | 5;

export function getSetupPreviewProgress(value: string | string[] | undefined) {
  switch (value) {
    case "1": return 1;
    case "2": return 2;
    case "3": return 3;
    case "4": return 4;
    case "5": return 5;
    default: return null;
  }
}

export function setupPreviewHref(progress: SetupPreviewProgress) {
  return `/sub?setupPreview=${progress}`;
}
