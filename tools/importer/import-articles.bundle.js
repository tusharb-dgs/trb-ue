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

  // tools/importer/import-articles.js
  var import_articles_exports = {};
  __export(import_articles_exports, {
    default: () => import_articles_default
  });
  var DAM = "/content/dam/tushar-eds-site/merkle-trb-ue";
  var ARTICLES = {
    "first-party-data-playbook": {
      title: "A Practical Playbook for First-Party Data",
      description: "Five steps to turn the customer data you already own into better experiences, without rebuilding your stack.",
      image: `${DAM}/data-analytics-gap.jpg`,
      imageAlt: "two colleagues reviewing data on a laptop",
      author: "Alex Morgan",
      category: "Data & Analytics",
      date: "2026-11-18",
      sections: [
        ["Start with the questions, not the data", "Sample text. Before connecting another source, agree on the three customer questions the business most needs answered. Every dataset you add should help answer one of them."],
        ["Make identity the backbone", "Sample text. A consistent customer identity across channels is what turns scattered events into a usable profile. Invest here first and every later use case gets cheaper."],
        ["Close the loop", "Sample text. Measure the experiences your data powers and feed the results back in. A playbook only works when it learns from what happened last time."]
      ]
    },
    "agentic-ai-in-customer-experience": {
      title: "What Agentic AI Means for Customer Experience",
      description: "AI agents that act on behalf of customers and brands are arriving fast. Here is how to prepare your experience strategy.",
      image: `${DAM}/adaptive-experiences-agentic-ai.jpg`,
      imageAlt: "woman with sunglasses smiling",
      author: "Priya Shah",
      category: "AI",
      date: "2026-10-30",
      sections: [
        ["From assistants to agents", "Sample text. Assistants answer questions; agents complete tasks. That shift changes which parts of the journey a brand actually controls."],
        ["Design for two audiences", "Sample text. Your content now has to work for people and for the agents acting for them. Clear structure and trustworthy data matter more than ever."],
        ["Start small, measure honestly", "Sample text. Pick one journey, define success up front, and expand only when the numbers hold up."]
      ]
    },
    "loyalty-programs-that-last": {
      title: "Loyalty Programs That Customers Actually Value",
      description: "Points alone no longer build loyalty. Recognition, relevance and real benefits do. A look at what lasting programs share.",
      image: `${DAM}/loyalty-barometer-report.jpg`,
      imageAlt: "smiling person in a colorful patterned jacket",
      author: "Jordan Lee",
      category: "Loyalty",
      date: "2026-09-22",
      sections: [
        ["Value beyond discounts", "Sample text. Members stay for experiences and recognition they cannot get elsewhere, not just for a percentage off."],
        ["Personal, not generic", "Sample text. Use what you know about members to make every touchpoint feel relevant, and be transparent about how you use it."]
      ]
    },
    "composable-commerce-checklist": {
      title: "A Checklist for Moving to Composable Commerce",
      description: "Thinking about replatforming? Use this checklist to decide what to keep, what to replace and how to sequence the move.",
      image: `${DAM}/party-city-shopify.jpg`,
      imageAlt: "woman smiling under a colorful balloon arch outside a shop",
      author: "Sam Rivera",
      category: "Commerce",
      date: "2026-08-14",
      sections: [
        ["Know why you are moving", "Sample text. Write down the business outcomes the new platform must unlock. They will guide every trade-off later."],
        ["Sequence by risk", "Sample text. Move the capabilities with the clearest payback first and keep the riskiest integrations for when the team has momentum."],
        ["Plan the cut-over early", "Sample text. Redirects, data migration and peak-season freezes all need dates long before launch day."]
      ]
    },
    "measuring-ai-readiness": {
      title: "How to Measure Your Organization\u2019s AI Readiness",
      description: "A simple scorecard across data, people and process to see where AI can create value now and what to fix first.",
      image: `${DAM}/five-patterns-enterprise-ai.jpg`,
      imageAlt: "three professional women smiling in a modern office",
      author: "Alex Morgan",
      category: "AI",
      date: "2026-07-08",
      sections: [
        ["Data foundations", "Sample text. Is the data you need accessible, governed and trusted? Most pilots stall here, not at the model."],
        ["People and skills", "Sample text. Map who will build, run and use AI solutions, and where training will make the biggest difference."],
        ["Process and governance", "Sample text. Decide how ideas get prioritized and how risk is reviewed before the first project starts."]
      ]
    }
  };
  function el(document, tag, textContent) {
    const node = document.createElement(tag);
    if (textContent) node.textContent = textContent;
    return node;
  }
  function metadata(document, values) {
    return WebImporter.DOMUtils.createTable(
      [["Metadata"], ...Object.entries(values).filter(([, v]) => v)],
      document
    );
  }
  function buildArticle(document, slug) {
    const a = ARTICLES[slug];
    const main = document.createElement("main");
    main.append(el(document, "h1", a.title));
    main.append(el(document, "p", a.description));
    const img = el(document, "img");
    img.src = a.image;
    img.alt = a.imageAlt;
    main.append(img);
    a.sections.forEach(([heading, text]) => {
      main.append(el(document, "h2", heading));
      main.append(el(document, "p", text));
    });
    main.append(el(document, "p", "This is a sample article created to demonstrate the Article List block."));
    main.append(metadata(document, {
      Title: a.title,
      Description: a.description,
      image: a.image,
      author: a.author,
      category: a.category,
      "publication-date": a.date
    }));
    return main;
  }
  function buildIndex(document) {
    const main = document.createElement("main");
    main.append(el(document, "h1", "Articles"));
    main.append(el(document, "p", "Sample articles on data, AI, loyalty and commerce, listed by the Article List block from the query index."));
    const parent = el(document, "a", "/articles");
    parent.href = "/articles";
    main.append(WebImporter.DOMUtils.createTable([
      ["Article List"],
      ["parent", parent],
      ["sort", "newest"],
      ["pagesize", "3"],
      ["filters", "true"]
    ], document));
    main.append(metadata(document, {
      Title: "Articles",
      Description: "Sample articles listed by the Article List block."
    }));
    return main;
  }
  var import_articles_default = {
    transform: ({ document, params }) => {
      const slug = new URL(params.originalURL).searchParams.get("article") || "index";
      if (slug === "index") {
        return [{ element: buildIndex(document), path: "/articles", report: { page: "articles" } }];
      }
      if (!ARTICLES[slug]) throw new Error(`unknown article: ${slug}`);
      return [{ element: buildArticle(document, slug), path: `/articles/${slug}`, report: { page: slug } }];
    }
  };
  return __toCommonJS(import_articles_exports);
})();
