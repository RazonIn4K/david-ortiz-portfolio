import fs from "node:fs"
import path from "node:path"
import postcss from "postcss"

import { describe, expect, it } from "vitest"

const homePageSource = fs.readFileSync(
  path.join(process.cwd(), "components", "personal-homepage.tsx"),
  "utf8",
)
const globalStyles = fs.readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8")
const css = postcss.parse(globalStyles)
const declarations = (selector: string, property: string) => {
  const values: string[] = []
  css.walkRules(selector, (rule) => {
    rule.walkDecls(property, (declaration) => {
      values.push(declaration.value)
    })
  })
  return values
}
const themeToggleSource = fs.readFileSync(
  path.join(process.cwd(), "components", "editorial-theme-toggle.tsx"),
  "utf8",
)

describe("personal homepage implementation contract", () => {
  it("renders the typed three-record proof model and editorial primary actions", () => {
    expect(homePageSource).toContain("homeProofRecords.map")
    expect(homePageSource).toContain("homePrimaryActions.map")
    expect(homePageSource).toContain('id="work"')
    expect(homePageSource).toContain('id="notes"')
  })

  it("removes the former service-like and brand-directory homepage structures", () => {
    for (const forbidden of [
      "const proofSurfaces",
      "const setupCards",
      "const workAreas",
      "dtz-services-section",
      "What David can set up",
      "Razon Live Lab",
      "razonlab.com",
      "businessSiteUrl",
      "Start a project",
      "AIAssistant",
      "@/components/ai-assistant",
      "/api/chat",
    ]) {
      expect(homePageSource).not.toContain(forbidden)
    }
  })

  it("keeps operational contact mechanics out of the public homepage", () => {
    for (const forbidden of [
      "ProtectedWhatsAppLink",
      "whatsappHref",
      "WhatsApp",
      "Contact guardrails",
      "short-lived challenge",
      "replay checks",
      "bare phone number",
    ]) {
      expect(homePageSource).not.toContain(forbidden)
    }

    expect(homePageSource).toContain("mailto:${contact.email}")
    expect(homePageSource).toContain("More ways to connect")
  })

  it("does not hide selected navigation items on small screens", () => {
    expect(globalStyles).not.toMatch(/\.dtz-nav-list li:nth-child\(\d+\)/)
    expect(globalStyles).not.toContain(".dtz-editorial-nav-links {\n    display: none;")
    expect(homePageSource).toContain("homeNavigation.map")
    expect(declarations(".dtz-editorial-nav-links", "flex-wrap")).toContain("wrap")
    expect(declarations(".dtz-editorial-nav-links", "overflow-x")).not.toContain("auto")
    expect(declarations(".dtz-editorial-nav-links", "overflow-x")).not.toContain("hidden")
  })

  it("allows editorial proof records and contact text to reflow", () => {
    expect(declarations(".dtz-editorial-record-link", "grid-template-columns")).toContain("minmax(0, 1fr)")
    expect(declarations(".dtz-editorial-evidence-strip", "flex-wrap")).toContain("wrap")
    expect(declarations(".dtz-editorial-record-action", "white-space")).not.toContain("nowrap")
    expect(declarations(".dtz-editorial-intro-card", "position")).not.toContain("absolute")
    expect(declarations(".dtz-editorial-contact-actions a.is-primary strong", "overflow-wrap")).toContain("anywhere")
    expect(declarations(".dtz-editorial-contact-actions a.is-primary strong", "overflow")).not.toContain("hidden")
  })

  it("keeps each theme control named when its visible text is hidden on phones", () => {
    expect(themeToggleSource).toContain("aria-label={`${option.label} theme`}")
    expect(themeToggleSource).toContain("aria-pressed={selected}")
  })

  it("keeps the critical proof content independent from client-side motion state", () => {
    expect(homePageSource).not.toContain('"use client"')
    expect(homePageSource).not.toContain('from "framer-motion"')
    expect(homePageSource).not.toContain("useReducedMotion")
    expect(homePageSource).not.toContain("initial={{ opacity: 0")
  })

  it("renders actual proof captures and a separate decorative generated hero visual", () => {
    expect(homePageSource).toContain("record.visual.src")
    expect(homePageSource).toContain("record.visual.alt")
    expect(homePageSource).toContain("record.visual.browserPath")
    expect(homePageSource).toContain("/visuals/editorial-systems-layers.webp")
    expect(homePageSource).toContain("Decorative systems study")
    expect(globalStyles).toContain("prefers-reduced-motion: reduce")
    expect(globalStyles).toContain("animation-timeline: view()")
  })

  it("uses durable editorial labels instead of stale snapshot counts or dates", () => {
    expect(homePageSource).toContain("Selected work and field notes")
    expect(homePageSource).toContain("Browse the security writeups")
    expect(homePageSource).not.toContain("August 2026")
    expect(homePageSource).not.toContain("all seven")
    expect(homePageSource).not.toContain("<strong>Now</strong>")
  })

  it("keeps one main landmark in the root layout instead of nesting another on the homepage", () => {
    expect(homePageSource).not.toMatch(/<main\b/)
    expect(homePageSource).not.toContain("</main>")
  })
})
