import type { Html } from "@effect/ui/html"

const icon = <M>(
  h: Html.H<M>,
  className: string,
  label: string,
  attrs: {
    viewBox: string
    fill: string
    stroke?: string
    "stroke-width"?: string
    "stroke-linecap"?: string
    "stroke-linejoin"?: string
  }
) =>
  h.svg.class(className).attrs({
    ...attrs,
    role: "img",
    "aria-label": label
  })

const stroke = {
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2",
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
} as const

export const homeIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "home", { viewBox: "0 0 24 24", ...stroke }).children(
    h.path.attr("d", "m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"),
    h.polyline.attr("points", "9 22 9 12 15 12 15 22")
  )

export const twitterIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "twitter", {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "stroke-width": "0"
  }).children(
    h.path.attr(
      "d",
      "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
    )
  )

export const gitHubIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "github", { viewBox: "0 0 16 16", fill: "currentColor" }).children(
    h.path.attr(
      "d",
      "M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
    )
  )

export const linkedinIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "linkedin", { viewBox: "0 0 24 24", fill: "currentColor" }).children(
    h.path.attr(
      "d",
      "M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 000 .14V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"
    )
  )

export const emailIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "email", { viewBox: "0 0 24 24", ...stroke }).children(
    h.rect.attrs({ width: "20", height: "16", x: "2", y: "4", rx: "2" }),
    h.path.attr("d", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7")
  )

export const listIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "List Icon", { viewBox: "0 0 24 24", ...stroke }).children(
    h.path.attr("d", "M3 12h.01"),
    h.path.attr("d", "M3 18h.01"),
    h.path.attr("d", "M3 6h.01"),
    h.path.attr("d", "M8 12h13"),
    h.path.attr("d", "M8 18h13"),
    h.path.attr("d", "M8 6h13")
  )

export const chevronUpIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "Up", { viewBox: "0 0 24 24", ...stroke }).children(h.path.attr("d", "m18 15-6-6-6 6"))

export const chevronDownIcon = <M>(h: Html.H<M>, className: string) =>
  icon(h, className, "Down", { viewBox: "0 0 24 24", ...stroke }).children(h.path.attr("d", "m6 9 6 6 6-6"))
