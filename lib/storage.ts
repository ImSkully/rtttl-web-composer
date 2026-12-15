import { parseRtttl, type Ringtone, serialize } from "./rtttl.ts";

const prefix = "rtttl:tone:";

export function savedToneNames(storage: Storage): string[] {
	const names: string[] = [];
	for (let i = 0; i < storage.length; i++) {
		const key = storage.key(i);
		if (key?.startsWith(prefix)) names.push(key.slice(prefix.length));
	}
	return names.sort((a, b) => a.localeCompare(b));
}

export function saveTone(storage: Storage, tune: Ringtone, replace = false): "saved" | "exists" {
	const key = prefix + tune.name;
	const value = serialize(tune);
	const previous = storage.getItem(key);
	if (!replace && previous !== null && previous !== value) return "exists";
	storage.setItem(key, value);
	return "saved";
}

export function loadTone(storage: Storage, name: string): Ringtone {
	const value = storage.getItem(prefix + name);
	if (value === null) throw new DOMException("This ringtone is no longer saved in this browser.", "NotFoundError");
	return parseRtttl(value);
}

export function deleteTone(storage: Storage, name: string) {
	storage.removeItem(prefix + name);
}

export function storageError(error: unknown): string {
	if (error instanceof SyntaxError) return `Could not load the saved ringtone. ${error.message}`;
	if (!(error instanceof DOMException)) throw error;
	if (error.name === "NotFoundError") return error.message;
	if (error.name === "QuotaExceededError") return "Not enough browser storage. Delete a saved ringtone or download a copy instead.";
	return "Browser storage is unavailable. Allow storage for this site or use Download to keep a copy.";
}
