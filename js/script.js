var appear = function () {
    let header = document.getElementById("main-header");
    header.style.opacity = "100%";
}

var openItems = function (obj) {
    for (let item of Object.values(obj.children).filter(c => c.classList.contains("items"))) {
        item.style.display = "block";
    }
}

var closeItems = function (obj) {
    for (let item of Object.values(obj.children).filter(c => c.classList.contains("items"))) {
        for (let photo of Object.values(item.children).filter(p => p.classList.contains("photo"))) {
            photo.style.display = "none";
        }
        item.style.display = "none";
    }
}

var arrangeGroupsEvenly = function () {
    for (let group of document.querySelectorAll(".skill-groups .group")) {
        if (group.clientWidth === 0) continue;

        let parent = group.querySelector(".parent");
        let children = Array.from(group.querySelectorAll(".child"));
        let columns = Math.max(1, Math.floor(group.clientWidth / 150));
        columns = Math.min(columns, Math.max(children.length, 1));
        group.style.setProperty("--group-columns", columns);

        let svg = group.querySelector(".group-lines");
        if (!svg) {
            svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.classList.add("group-lines");
            svg.setAttribute("aria-hidden", "true");
            group.prepend(svg);
        }

        let groupBounds = group.getBoundingClientRect();
        svg.setAttribute("viewBox", `0 0 ${groupBounds.width} ${groupBounds.height}`);
        svg.replaceChildren();
        if (!parent || children.length === 0) continue;

        let parentBounds = parent.getBoundingClientRect();
        let startX = parentBounds.left + parentBounds.width / 2 - groupBounds.left;
        let startY = parentBounds.bottom - groupBounds.top;
        for (let child of children) {
            let childBounds = child.getBoundingClientRect();
            let line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", startX);
            line.setAttribute("y1", startY);
            line.setAttribute("x2", childBounds.left + childBounds.width / 2 - groupBounds.left);
            line.setAttribute("y2", childBounds.top - groupBounds.top);
            svg.append(line);
        }
    }
}

var arrangeGroupsBeforeReveal = function () {
    let groups = document.querySelector(".skill-groups");
    let collapse = groups && groups.closest(".collapse");
    let wasCollapsed = collapse && !collapse.classList.contains("show");

    if (wasCollapsed) collapse.classList.add("show");
    try {
        arrangeGroupsEvenly();
    } finally {
        if (wasCollapsed) collapse.classList.remove("show");
    }
}

var revealSections = function () {
    let mainElement = document.querySelector("main");
    let sections = Array.from(document.querySelectorAll("main > section"));
    sections.forEach((section, index) => {
        section.style.setProperty("--reveal-delay", `${index * 150}ms`);
    });

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            mainElement.classList.add("sections-loaded");
            sections.forEach(section => section.removeAttribute("inert"));
        });
    });
}

var toggleSection = function (evt) {
    let parent = evt.parentElement;
    if (parent.classList.contains("opened")) {
        parent.classList.remove("opened");
        closeItems(parent);
        setTimeout(() => parent.style.width = "25%", 400);
    } else {
        parent.classList.add("opened");
        parent.style.width = "50%";
        setTimeout(() => openItems(parent), 400);
    }
}

var main = function () {
    setTimeout(appear, 400);
    arrangeGroupsBeforeReveal();
    revealSections();
}

window.addEventListener("resize", arrangeGroupsEvenly);
document.addEventListener("shown.bs.collapse", arrangeGroupsEvenly);