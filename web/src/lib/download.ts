// The download of a file made in the page: the licence of the robot, the session journal.

/** How long the browser may take to start a download, in milliseconds. */
const DOWNLOAD_START = 60_000;

/** Downloads a file made in the page, under this name. */
export function download(file: Blob, name: string): void {
	const address = URL.createObjectURL(file);
	const link = document.createElement('a');
	link.href = address;
	link.download = name;
	link.click();
	setTimeout(() => {
		URL.revokeObjectURL(address);
	}, DOWNLOAD_START);
}
