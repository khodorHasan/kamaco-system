// ملف بينتظر المودال يفتح
let pending: File | null = null;

export function setPendingImport(file: File) {
  pending = file;
}

export function takePendingImport() {
  const file = pending;
  pending = null;
  return file;
}
