/**
 * Imgur API boundary for enriching Notion-sourced keeb entries with image
 * dimensions. Notion stores the image URL; Imgur is the source of truth for
 * width/height metadata needed by image rendering.
 *
 * When an album image is missing or the API fails, the Notion-only entry is
 * returned unchanged. Dimensions are only ever Imgur-reported numbers — this
 * module never synthesizes width/height.
 */

export type KeebDetails = {
	name: string;
	tags: Array<{ name: string }>;
	image: {
		url: string;
		height: number;
		width: number;
	};
};

export type KeebDetailsFromNotion = Omit<KeebDetails, "image"> & {
	image: Omit<KeebDetails["image"], "height" | "width">;
};

type ImgurClientOptions = {
	client_id?: string;
	base_url?: string;
	album_url?: string;
};
export class ImgurClient {
	private client_id: string;
	base_url: string;
	album_url: string;

	constructor({ base_url = "https://api.imgur.com/3", client_id, album_url }: ImgurClientOptions) {
		if (!client_id) {
			throw new Error("Imgur API client ID is missing");
		}
		if (!album_url) {
			throw new Error("Imgur target album is undefined");
		}

		this.client_id = client_id;
		this.base_url = base_url;
		this.album_url = album_url;
	}

	async getImgurAlbumImages() {
		const request = await fetch(`${this.base_url}/album/${this.album_url}/images`, {
			method: "GET",
			headers: {
				Authorization: `Client-ID ${this.client_id}`,
			},
		});

		const data = await request.json();
		if (!isImgurAlbumResponse(data)) {
			throw new Error("Imgur API returned unexpected data");
		}
		return data.data;
	}

	async addImgurImagesData(
		imagesData: Array<KeebDetailsFromNotion>,
	): Promise<Array<KeebDetails | KeebDetailsFromNotion>> {
		const albumImagesData = await this.getImgurAlbumImages();

		const enrichedImagesData = imagesData.map((imageData) => {
			const { image } = imageData;

			const imgurImage = albumImagesData?.find(({ link }) => link === image.url);
			if (typeof imgurImage !== "undefined") {
				const enriched: KeebDetails = {
					...imageData,
					image: {
						...imageData.image,
						height: imgurImage.height,
						width: imgurImage.width,
					},
				};
				return enriched;
			}

			return imageData;
		});
		return enrichedImagesData;
	}
}

function isImgurImage(value: unknown): value is ImgurImage {
	if (typeof value !== "object" || value === null) {
		return false;
	}

	if (!("link" in value) || !("height" in value) || !("width" in value)) {
		return false;
	}

	return (
		typeof value.link === "string" &&
		typeof value.height === "number" &&
		typeof value.width === "number"
	);
}

function isImgurAlbumResponse(value: unknown): value is ImgurAPIResponse<Array<ImgurImage>> {
	if (typeof value !== "object" || value === null || !("data" in value)) {
		return false;
	}

	return Array.isArray(value.data) && value.data.every((image) => isImgurImage(image));
}

interface ImgurImage {
	id: string;
	title: null;
	description: null;
	datetime: number;
	type: string;
	animated: boolean;
	width: number;
	height: number;
	size: number;
	views: number;
	bandwidth: number;
	vote: null;
	favorite: boolean;
	nsfw: null;
	section: null;
	account_url: null;
	account_id: null;
	is_ad: boolean;
	in_most_viral: boolean;
	has_sound: boolean;
	tags: unknown[];
	ad_type: number;
	ad_url: string;
	edited: string;
	in_gallery: boolean;
	deletehash: string;
	name: string;
	link: string;
}

interface ImgurAPIResponse<Type> {
	data: Type;
	status: number;
	success: boolean;
}
