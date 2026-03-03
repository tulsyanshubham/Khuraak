"use client";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avater";
import { assets } from "@/constants/assets";
import { theme } from "@/hooks/Atoms";
import fetchContentType from "@/lib/strapi/fetchContentType.js";
import axios from "axios";
import { useAtom } from "jotai";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";

export default function Page({ params }) {
  const [slug, setSlug] = useState(null);
  const [blog, setBlog] = useState(null);
  const [textColor, setTextColor] = useState("");

  const [siteTheme] = useAtom(theme);

  // Unwrapping the params
  useEffect(() => {
    async function unwrapParams() {
      const unwrappedParams = await params;
      setSlug(unwrappedParams.slug);
      fetchBlogs(unwrappedParams.slug);
    }
    unwrapParams();
  }, [params]);

  useEffect(() => {
    if (siteTheme === "dark") {
      document.body.classList.add("dark");
      setTextColor(""); // Default text color for dark theme
    } else {
      document.body.classList.remove("dark");
      setTextColor("color:hsl(0,0%,0%)"); // Light theme text color
    }
    return () => {
      document.body.classList.remove(siteTheme);
    };
  }, [siteTheme]);

  // const fetchBlogs = async (slug) => {
  //   try {
  //     const response = await axios.get(
  //       `${process.env.NEXT_PUBLIC_STRAPI_URL}/blogs?filters[slug][$eq]=${slug}`,
  //       {
  //         headers: {
  //           Authorization: process.env.NEXT_PUBLIC_STRAPI_BEARER_TOKEN,
  //         },
  //       }
  //     );
  //     console.log(response.data.data[0]);
  //     setBlog(response.data.data[0]);
  //   } catch (error) {
  //     console.error(
  //       "Error fetching blogs:",
  //       error.response?.data || error.message
  //     );
  //   }
  // };
  // const fetchBlogs = async () => {
  //   const unwrappedParams = await params;
  //   const pageData = await fetchContentType(
  //     "blogs",
  //     {
  //       filters: {
  //         slug: unwrappedParams.slug,
  //         //   locale: params.locale,
  //       },
  //     },
  //     true
  //   );
  //   console.log(pageData.data[0]);
  //   setBlog(pageData.data[0]);
  // };

  // useEffect(() => {
  //   fetchBlogs(slug);
  // }, [slug]);

  const modifyData = (data) => {
    const date = new Date(data);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? String(hours).padStart(2, "0") : "12";

    return `${day}/${month}/${year}, ${hours}:${minutes} ${ampm}`;
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center">
      <Header />
      {blog ? (
        <div className="mt-24 mx-6 md:mt-24 md:mb-10 md:px-12 py-3 px-4 rounded-2xl flex flex-col items-center justify-center max-w-7xl border-2 border-gray-600 dark:border-gray-500">
          <div className="px-5 py-6 flex flex-col items-center justify-center text-neutral-800 dark:text-gray-200 text-center">
            <span className="font-semibold text-2xl md:text-4xl">
              {blog?.title}
            </span>
            <span className="text-base md:text-xl text-ktheme-600 dark:text-ktheme-500">
              {blog?.description}
            </span>
          </div>
          <div className="w-[90%] md:w-[70%] aspect-video overflow-hidden mb-6 border-4 md:border-8 rounded-3xl border-neutral-300 dark:border-neutral-800">
            <Image
              className="object-cover aspect-video object-center"
              src={blog?.image_uri || "/images/placeholder.jpg"}
              alt={blog?.image_uri || "image not found"}
              layout="responsive"
              width={1920}
              height={1080}
            />
          </div>

          {blog.author_profile_url && (
            <div className="w-full px-5 flex flex-col sm:flex-row justify-center sm:justify-between items-center sm:gap-3 text-base">
              <Link
                href={blog?.author_profile_url}
                target="_blank"
                className="flex items-center justify-start gap-2"
              >
                <Avatar className="h-10 w-10 rounded-full border-2 object-cover">
                  {!blog.avatar && <AvatarImage src={assets.avater} />}
                  <AvatarFallback className="text-xl font-bold">
                    {blog.author_name[0]}
                  </AvatarFallback>
                </Avatar>
                <span>{blog.author_name}</span>
              </Link>
              <div>
                <span className="font-semibold">Published At: </span>
                <span>{modifyData(blog?.publishedAt)}</span>
              </div>
              {/* <div>
                            <span className="font-semibold">Updated At: </span>
                            <span>{modifyData(blog?.updatedAt)}</span>
                        </div> */}
            </div>
          )}

          <div className="prose prose-invert max-w-none mx-auto text-black dark:text-gray-200">
            <span
              dangerouslySetInnerHTML={{
                __html: blog?.blog_page_data
                  .replace(/color:hsl\(0, 0%, 0%\)/g, textColor)
                  .replace(/color:hsl\(0, 0%, 100%\)/g, textColor)
                  .replace(/<(strong|em|b|u|h[1-6])>/g, `<$1 style="${textColor};">`)
                  .replace(/<a>/g, `<a style="${textColor};">`),
              }}
            />
          </div>
        </div>
      ) : (
        <div className="w-full flex items-center justify-center h-full my-auto">
          <div className="animate-spin rounded-full h-32 w-32 border-t-8 border-b-8 border-transparent border-t-ktheme-600 dark:border-t-ktheme-300 shadow-lg"></div>
        </div>
      )}
      <Footer />
    </div>
  );
}
