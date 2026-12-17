// Filter distressing headlines. Mostly applies to the home page.

(() => {
    const FILTER_KEYWORDS = [
        "after an ice raid",
        "sexual-assault",
        "struck and killed by plane",
        "Massachusetts Man in a Hoodie",
        "Extorted by Sexual Partner",
        "Murder of Wife and Son",
        "Dead Bodies",
        "Therapists to Blame",
        "Hate Crime",
        "School Shoot",
        "School Shooting",
        "Sexual Assault",
        "Sexual Violence",
        "The Idaho Murders",
        "Helicopter parents",
        "Wine That Pairs",
        "Domestic Abuse",
        "Sex Abuse",
        "Teen Marriage",
        "Shadow of My Own Thinness",
        "Murder Trial",
        "Luigi Mangione",
        "Hayden Panettiere",
        "L3Harris Ousts CEO",
        "Misbehaving CEOs",
        "Epstein",
        "Rape Allegations",
        "Fort Hood Shooter",
        "Firing Squad",
        "Fraternities at Cornell",
        "Shot and Killed",
        "sexually abused",
        "Cornell 7",
        "sex trafficking",
        "autism",
        "transgender",
        "sexual abuse",
        "sex-assault",
        "dead in shooting",
        "cut off his own foot",
        "sexual misconduct",
    ];

    // Regex patterns that catch word variants
    const STEMS = [
        "murder\\w*",
        "kill(s|ed|ing|er|ers|ings)?",
        "shoot(ing|ings|er|ers)",
        "stabb(ed|ing|ings)",
        "massacre[sd]?",
    ];

    // Set to true to show only stories from these URL sections
    const USE_ALLOWLIST = false;
    const ALLOWED = ["science", "tech", "arts-culture"];

    // Compile once. Hyphens and spaces are treated alike.
    const PATTERN = new RegExp(
        `\\b(${FILTER_KEYWORDS.map(w => w.replace(/-/g, " ")).concat(STEMS).join("|")})\\b`, "i");

    function isBlocked(el) {
        const link = el.closest("a") || el.querySelector("a");
        const url = link ? new URL(link.href, location.href) : null;
        const text = `${el.textContent} ${url ? url.pathname : ""}`.replace(/[-\s]+/g, " ");
        if (PATTERN.test(text)) return true;

        // Article URLs look like /section/...; leave other links alone
        if (!USE_ALLOWLIST || !url || el.tagName === "P") return false;
        const parts = url.pathname.split("/").filter(Boolean);
        return url.hostname === "www.wsj.com" && parts.length > 1 && !ALLOWED.includes(parts[0]);
    }

    function filterArticles() {
        document.querySelectorAll("h1, h2, h3, p").forEach(el => {
            if (!el.isConnected || !isBlocked(el)) return;

            const card = el.closest("article") || el.parentElement;
            // Don't wipe a whole article over one paragraph
            const wholeArticle = el.tagName === "P" && card.querySelectorAll("p").length > 3;
            removeContainer(wholeArticle ? el : card);
        });
    }

    filterArticles();

    new MutationObserver(filterArticles).observe(document.body, {
        childList: true,
        subtree: true
    });
})();
