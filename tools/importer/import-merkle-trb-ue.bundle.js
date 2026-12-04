/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-merkle-trb-ue.js
  var import_merkle_trb_ue_exports = {};
  __export(import_merkle_trb_ue_exports, {
    default: () => import_merkle_trb_ue_default
  });
  function text(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  var DAM_FOLDER = "/content/dam/tushar-eds-site/merkle-trb-ue";
  var DAM_ASSETS = {
    "adaptive-experiences-powered-by-agentic-ai1": "adaptive-experiences-agentic-ai.jpg",
    "party city 1920": "party-city-shopify.jpg",
    "hero-image-1920": "data-analytics-gap.jpg"
  };
  var MISSING_ALT = {
    "party city 1920": "woman smiling under a colorful balloon arch outside a shop"
  };
  function desktopImage(item) {
    const img = item.querySelector("img");
    if (!(img == null ? void 0 : img.src)) return null;
    const name = decodeURIComponent(new URL(img.src, "https://www.merkle.com").pathname.split("/").pop().split(":")[0]).toLowerCase();
    const file = DAM_ASSETS[name];
    const src = file ? `${DAM_FOLDER}/${file}` : img.src;
    return { src, alt: img.getAttribute("alt") || MISSING_ALT[name] || "" };
  }
  function buildSlide(item, index, document) {
    const image = desktopImage(item);
    const imageCell = [];
    if (image) {
      const img = document.createElement("img");
      img.src = image.src;
      img.alt = image.alt;
      imageCell.push(img);
    }
    const content = [];
    const pretitle = text(item.querySelector(".cmp-teaser__pretitle"));
    const title = text(item.querySelector(".cmp-teaser__title"));
    const description = text(item.querySelector(".cmp-teaser__description"));
    if (pretitle) {
      const p = document.createElement("p");
      p.textContent = pretitle;
      content.push(p);
    }
    if (title) {
      const h = document.createElement(index === 0 ? "h1" : "h2");
      h.textContent = title;
      content.push(h);
    }
    if (description) {
      const p = document.createElement("p");
      p.textContent = description;
      content.push(p);
    }
    [...item.querySelectorAll(".cmp-teaser__action-link")].slice(0, 2).forEach((link) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = new URL(link.getAttribute("href"), "https://www.merkle.com").href;
      a.textContent = text(link);
      p.append(a);
      content.push(p);
    });
    return [imageCell, content];
  }
  var import_merkle_trb_ue_default = {
    transform: ({ document }) => {
      const main = document.createElement("main");
      const items = [...document.querySelectorAll(".cmp-carousel .cmp-carousel__item")];
      const cells = [["Hero Carousel"]];
      items.forEach((item, i) => cells.push(buildSlide(item, i, document)));
      main.append(WebImporter.DOMUtils.createTable(cells, document));
      const meta = WebImporter.Blocks.getMetadata(document) || {};
      meta.Title = "Merkle | Hero Carousel";
      delete meta.Image;
      main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
      return [{
        element: main,
        path: "/merkle-trb-ue",
        report: { slides: items.length }
      }];
    }
  };
  return __toCommonJS(import_merkle_trb_ue_exports);
})();
