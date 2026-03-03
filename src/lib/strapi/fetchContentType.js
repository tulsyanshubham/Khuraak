"use server";
import { draftMode } from "next/headers";
import qs from "qs";

const baseURL = `${process.env.NEXT_PUBLIC_STRAPI_URL}`;
console.log(baseURL);
export default async function fetchContentType(contentType, params) {
  // Check if Next.js draft mode is enabled
  //   const { draftMode } = await draftMode();
  const { isEnabled: isDraftMode } = await draftMode();

  try {
    const queryParams = { ...params };
    // Add status=draft parameter when draft mode is enabled
    if (isDraftMode) {
      queryParams.status = "draft";
    }

    const url = `${baseURL}/${contentType}?${qs.stringify(queryParams)}`;
    const response = await fetch(url, {
      headers: {
        Authorization: process.env.NEXT_PUBLIC_STRAPI_BEARER_TOKEN,
      },
    });
    if (!response.ok) {
      throw new Error(
        `Failed to fetch data from Strapi (url=${url}, status=${response.status})`
      );
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching content:", error);
    throw error;
  }
}
