<h1 align="center">🛡️ Satya Tej Enumula · Portfolio</h1>

<h3 align="center">Head of SOC · Cybersecurity Architect · Builder of 243 security connectors</h3>

<p align="center">
  <a href="https://esatyatej1.github.io/SatyaEnumula_Portfolio/">
    <img src="https://img.shields.io/badge/🌐_LIVE_SITE-esatyatej1.github.io-00e5ff?style=for-the-badge&logo=github&logoColor=white&labelColor=04060c" alt="Live Site" />
  </a>
  <a href="https://www.linkedin.com/in/satya-tej-enumula/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 👉 [esatyatej1.github.io/SatyaEnumula_Portfolio](https://esatyatej1.github.io/SatyaEnumula_Portfolio/)

A 3D, motion-driven portfolio. A live Three.js scene (an extruded security shield inside an energy core, wrapped in a network of 243 connector nodes, orbit rings and data packets) follows you through the page, moving and reshaping for each section.

## What's on the site

| Section | Content |
|---|---|
| **Hero** | Split-letter title reveal, role typer, live HUD, boot sequence |
| **Whoami** | Background, frameworks, recognition, YAML profile terminal |
| **SOCPilot MCP** | Featured build, with an animated triage session (IOC lookup → ATT&CK mapping → verdict) |
| **Journey** | Scroll-drawn career timeline: Varutra Consulting, Pyramid Softsol, AMC Square, plus client operations (NDA-anonymised) |
| **Builds** | Filterable 3D-tilt project cards: SOCPilot, X-A.R.V.I.S, Security-Checklist-Pro, SOC KPI generator, uptime monitor, SOC Knowledge Hub, FinDuo, Finance-Pro, Skin-AI-Lab and more |
| **Integrations** | 243 connectors in 17 categories. Hover a category to light up its nodes in the 3D network |
| **Arsenal** | Security stack, AI tooling, code and certifications |
| **Contact** | Email, LinkedIn, GitHub |

## Built with

```
HTML · CSS · JavaScript (ES modules, no build step)
Three.js 0.160: custom GLSL shaders, UnrealBloom post-processing
GSAP 3 + ScrollTrigger: reveals, scrubbed timeline, counters
Fonts: Sora, Inter, JetBrains Mono
Hosting: GitHub Pages
```

Respects `prefers-reduced-motion`, works without WebGL (the 3D layer is loaded separately and the content stays readable), and is responsive down to phone widths.

## Structure

```
index.html   content and sections
styles.css   theme, layout, responsive rules
script.js    UI motion: boot, reveals, typer, terminal, tilt, filters, connectors
scene.js     the Three.js scene and scroll choreography
```

## Run locally

ES modules need a server, so don't open the file directly:

```bash
git clone https://github.com/esatyatej1/SatyaEnumula_Portfolio.git
cd SatyaEnumula_Portfolio
python -m http.server 8000
# open http://localhost:8000
```

---

<p align="center"><sub>© 2026 Satya Tej Enumula · Securing the digital frontier, one incident at a time.</sub></p>
