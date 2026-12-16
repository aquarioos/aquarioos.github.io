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
        if (!parent) continue;
        let childRow = Array.from(group.children).find(child => child.classList.contains("group-children"));
        if (children.length <= 2 && childRow) {
            childRow.replaceWith(...Array.from(childRow.children));
            childRow = null;
        }
        group.dataset.layout = children.length === 1 ? "single" : children.length === 2 ? "pair" : "branch";

        if (children.length === 1) {
            group.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))";
            group.style.justifyContent = "";
            parent.style.gridColumn = "2";
            parent.style.gridRow = "1";
            children[0].style.gridColumn = "3";
            children[0].style.gridRow = "1";
        } else if (children.length === 2) {
            group.style.gridTemplateColumns = "minmax(0, 1fr) auto minmax(0, 1fr)";
            group.style.justifyContent = "";
            parent.style.gridColumn = "2";
            parent.style.gridRow = "1";
            children[0].style.gridColumn = "1";
            children[0].style.gridRow = "1";
            children[1].style.gridColumn = "3";
            children[1].style.gridRow = "1";
        } else if (children.length > 2) {
            let columns = Math.max(3, Math.floor(group.clientWidth / 150));
            if (columns % 2 === 0) columns--;
            let middleColumn = Math.ceil(columns / 2);
            let tracks = Array(columns).fill("minmax(0, 1fr)");
            tracks[middleColumn - 1] = "auto";
            group.style.gridTemplateColumns = tracks.join(" ");
            group.style.justifyContent = "";
            parent.style.gridColumn = String(middleColumn);
            parent.style.gridRow = "1";

            children[0].style.gridColumn = "1";
            children[0].style.gridRow = "1";
            children[1].style.gridColumn = String(columns);
            children[1].style.gridRow = "1";
            if (!childRow) {
                childRow = document.createElement("div");
                childRow.classList.add("group-children");
                group.append(childRow);
            }
            children.slice(2).forEach(child => childRow.append(child));
            childRow.style.gridColumn = "1 / -1";
            childRow.style.gridRow = "2";
        } else {
            group.style.gridTemplateColumns = "minmax(0, 1fr)";
            parent.style.gridColumn = "1";
            parent.style.gridRow = "1";
        }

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
        let parentCenterX = parentBounds.left + parentBounds.width / 2;
        let parentCenterY = parentBounds.top + parentBounds.height / 2;
        for (let child of children) {
            let childBounds = child.getBoundingClientRect();
            let line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            let childCenterX = childBounds.left + childBounds.width / 2;
            let childCenterY = childBounds.top + childBounds.height / 2;
            line.setAttribute("x1", parentCenterX - groupBounds.left);
            line.setAttribute("y1", parentCenterY - groupBounds.top);
            line.setAttribute("x2", childCenterX - groupBounds.left);
            line.setAttribute("y2", childCenterY - groupBounds.top);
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