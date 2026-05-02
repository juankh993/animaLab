const presets = [
    {
        id: 'soft-enter',
        title: 'Entrada suave',
        label: 'Soft enter',
        description: 'Fade + lift para cards, modales y bloques editoriales.',
        values: { opacity: 0, translateY: 42, scale: 0.94, rotate: 0, duration: 520, delay: 0, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
    {
        id: 'spring-pop',
        title: 'Spring pop',
        label: 'Spring pop',
        description: 'Microinteraccion con escala y rebote controlado.',
        values: { opacity: 0, translateY: 18, scale: 0.78, rotate: 0, duration: 620, delay: 60, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    },
    {
        id: 'drawer-slide',
        title: 'Slide lateral',
        label: 'Drawer slide',
        description: 'Ideal para nav mobile, paneles y drawers.',
        values: { opacity: 0, translateY: 0, scale: 1, rotate: -8, duration: 440, delay: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
    {
        id: 'quick-toast',
        title: 'Toast rapido',
        label: 'Quick toast',
        description: 'Aparicion corta para feedback de acciones.',
        values: { opacity: 0, translateY: -28, scale: 0.98, rotate: 0, duration: 280, delay: 0, easing: 'ease-in-out' },
    },
];

const initialLibrary = [
    { id: 'modal-soft', name: 'modal-soft-enter', presetId: 'soft-enter' },
    { id: 'button-press', name: 'button-press-pop', presetId: 'spring-pop' },
    { id: 'mobile-menu', name: 'mobile-menu-slide', presetId: 'drawer-slide' },
];

const state = {
    activePreset: presets[0],
    element: 'card',
    trigger: 'load',
    device: 'desktop',
    format: 'gsap',
    library: [...initialLibrary],
    values: { ...presets[0].values },
    scroll: {
        start: 'top 85%',
        end: 'bottom 35%',
        scrub: false,
        markers: true,
    },
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const dom = {
    presetList: $('#presetList'),
    libraryList: $('#libraryList'),
    previewObject: $('#previewObject'),
    stage: $('#stage'),
    scrollGuide: $('.scroll-guide'),
    title: $('#projectTitle'),
    activePresetLabel: $('#activePresetLabel'),
    codeOutput: $('#codeOutput'),
    opacityBlock: $('#opacityBlock'),
    transformBlock: $('#transformBlock'),
    timelineDuration: $('#timelineDuration'),
    easingDot: $('#easingDot'),
    toast: $('#toast'),
    savePattern: $('#savePattern'),
    copyCode: $('#copyCode'),
    restartAnimation: $('#restartAnimation'),
    gsapStatus: $('#gsapStatus'),
};

const controls = {
    opacity: $('#opacity'),
    translateY: $('#translateY'),
    scale: $('#scale'),
    rotate: $('#rotate'),
    duration: $('#duration'),
    delay: $('#delay'),
    easing: $('#easing'),
};

const scrollControls = {
    start: $('#scrollStart'),
    end: $('#scrollEnd'),
    scrub: $('#scrub'),
    markers: $('#markers'),
};

let activeTween = null;
let activeScrollTrigger = null;

const outputs = {
    opacity: $('#opacityValue'),
    translateY: $('#translateYValue'),
    scale: $('#scaleValue'),
    rotate: $('#rotateValue'),
    duration: $('#durationValue'),
    delay: $('#delayValue'),
};

const formatValue = (key, value) => {
    if (key === 'translateY') return `${value}px`;
    if (key === 'rotate') return `${value}deg`;
    if (key === 'duration' || key === 'delay') return `${value}ms`;
    return `${value}`;
};

const renderPresets = () => {
    dom.presetList.innerHTML = presets.map((preset) => `
        <button class="preset-item ${preset.id === state.activePreset.id ? 'is-active' : ''}" data-preset="${preset.id}">
            <span>${preset.title}</span>
            <small>${preset.description}</small>
        </button>
    `).join('');
};

const renderLibrary = () => {
    dom.libraryList.innerHTML = state.library.map((item) => {
        const preset = presets.find((presetItem) => presetItem.id === item.presetId) || state.activePreset;
        return `
            <button class="library-item" data-library="${item.id}">
                <span>${item.name}</span>
                <small>${preset.label}</small>
            </button>
        `;
    }).join('');
};

const getElementMarkupClass = () => {
    const base = 'preview-object';
    return `${base} preview-${state.element}`;
};

const renderElementContent = () => {
    const content = {
        card: `
            <div class="preview-media"></div>
            <div class="preview-copy">
                <span>Campaign card</span>
                <strong>Interaccion lista para entregar</strong>
                <p>Un bloque de UI para probar timing, easing y estados sin abrir el proyecto principal.</p>
            </div>
        `,
        button: '<span class="button-shine"></span><strong>Reservar demo</strong>',
        modal: `
            <div class="modal-bar"><span></span><span></span><span></span></div>
            <strong>Confirmar publicacion</strong>
            <p>La animacion define como aparece, responde y sale este componente.</p>
            <button>Publicar</button>
        `,
    };

    dom.previewObject.className = getElementMarkupClass();
    dom.previewObject.innerHTML = content[state.element];
};

const setControlValues = () => {
    Object.entries(state.values).forEach(([key, value]) => {
        if (controls[key]) controls[key].value = value;
        if (outputs[key]) outputs[key].textContent = formatValue(key, value);
    });
};

const getAnimationVars = () => {
    const { opacity, translateY, scale, rotate, duration, delay, easing } = state.values;
    return {
        opacity,
        translateY,
        scale,
        rotate,
        duration,
        delay,
        easing,
        transform: `translate3d(0, ${translateY}px, 0) scale(${scale}) rotate(${rotate}deg)`,
    };
};

const gsapEaseMap = {
    'cubic-bezier(0.22, 1, 0.36, 1)': 'power3.out',
    'cubic-bezier(0.16, 1, 0.3, 1)': 'expo.out',
    'cubic-bezier(0.34, 1.56, 0.64, 1)': 'back.out(1.7)',
    'ease-in-out': 'power2.inOut',
    linear: 'none',
};

const hasGsap = () => Boolean(window.gsap);
const hasScrollTrigger = () => Boolean(window.gsap && window.ScrollTrigger);
const getGsapEase = () => gsapEaseMap[state.values.easing] || 'power3.out';

const killGsapInstances = () => {
    if (activeTween) {
        activeTween.kill();
        activeTween = null;
    }

    if (activeScrollTrigger) {
        activeScrollTrigger.kill();
        activeScrollTrigger = null;
    }
};

const updateGsapStatus = () => {
    if (!dom.gsapStatus) return;

    if (hasScrollTrigger()) {
        dom.gsapStatus.textContent = 'Ready';
        dom.gsapStatus.classList.add('is-ready');
        return;
    }

    dom.gsapStatus.textContent = 'CDN';
    dom.gsapStatus.classList.remove('is-ready');
};

const applyAnimation = () => {
    const vars = getAnimationVars();

    dom.previewObject.style.setProperty('--from-opacity', vars.opacity);
    dom.previewObject.style.setProperty('--from-transform', vars.transform);
    dom.previewObject.style.setProperty('--duration', `${vars.duration}ms`);
    dom.previewObject.style.setProperty('--delay', `${vars.delay}ms`);
    dom.previewObject.style.setProperty('--easing', vars.easing);
    dom.easingDot.style.animationDuration = `${Math.max(vars.duration, 240)}ms`;
    dom.easingDot.style.animationTimingFunction = vars.easing;
    dom.stage.classList.toggle('is-scroll-mode', state.trigger === 'scroll');

    restartAnimation();
};

const setGsapFromState = () => {
    if (!hasGsap()) return;

    const { opacity, translateY, scale, rotate } = state.values;
    window.gsap.set(dom.previewObject, {
        opacity,
        y: translateY,
        scale,
        rotate,
        clearProps: 'animation',
    });
};

const playGsapAnimation = () => {
    if (!hasGsap()) return false;

    const { opacity, translateY, scale, rotate, duration, delay } = state.values;
    killGsapInstances();

    activeTween = window.gsap.fromTo(dom.previewObject, {
        opacity,
        y: translateY,
        scale,
        rotate,
    }, {
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: 0,
        duration: duration / 1000,
        delay: delay / 1000,
        ease: getGsapEase(),
        overwrite: true,
    });

    return true;
};

const setupScrollTrigger = () => {
    killGsapInstances();
    dom.stage.classList.add('is-scroll-mode');

    if (!hasScrollTrigger()) {
        dom.previewObject.classList.remove('is-animated');
        return;
    }

    window.gsap.registerPlugin(window.ScrollTrigger);
    setGsapFromState();

    const { opacity, translateY, scale, rotate, duration } = state.values;
    activeTween = window.gsap.fromTo(dom.previewObject, {
        opacity,
        y: translateY,
        scale,
        rotate,
    }, {
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: 0,
        duration: duration / 1000,
        ease: getGsapEase(),
        paused: true,
        overwrite: true,
    });

    activeScrollTrigger = window.ScrollTrigger.create({
        trigger: dom.previewObject,
        scroller: dom.stage,
        start: state.scroll.start,
        end: state.scroll.end,
        scrub: state.scroll.scrub,
        markers: state.scroll.markers,
        animation: activeTween,
        toggleActions: state.scroll.scrub ? undefined : 'play none none reverse',
        invalidateOnRefresh: true,
    });

    window.requestAnimationFrame(() => window.ScrollTrigger.refresh());
};

const restartAnimation = (force = false) => {
    if (state.trigger === 'scroll') {
        setupScrollTrigger();
        return;
    }

    dom.stage.classList.remove('is-scroll-mode');
    killGsapInstances();
    dom.previewObject.classList.remove('is-animated');
    void dom.previewObject.offsetWidth;

    if (hasGsap()) {
        if (force || state.trigger === 'load') {
            playGsapAnimation();
        } else {
            setGsapFromState();
        }
        return;
    }

    if (force || state.trigger === 'load') {
        dom.previewObject.classList.add('is-animated');
    }
};

const renderTimeline = () => {
    const { duration, delay } = state.values;
    const total = Math.max(duration + delay, 600);
    const left = Math.min((delay / total) * 100, 75);
    const width = Math.max((duration / total) * 100, 16);

    dom.timelineDuration.textContent = `${delay}ms - ${delay + duration}ms`;
    [dom.opacityBlock, dom.transformBlock].forEach((block) => {
        block.style.left = `${left}%`;
        block.style.width = `${Math.min(width, 100 - left)}%`;
    });
};

const generateFramerCode = () => {
    const { opacity, translateY, scale, rotate, duration, delay, easing } = state.values;
    return `import { motion } from "framer-motion";

export function PrototypeMotion() {
  return (
    <motion.div
      initial={{
        opacity: ${opacity},
        y: ${translateY},
        scale: ${scale},
        rotate: ${rotate}
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: 0
      }}
      transition={{
        duration: ${Number(duration / 1000).toFixed(2)},
        delay: ${Number(delay / 1000).toFixed(2)},
        ease: "${easing}"
      }}
    />
  );
}`;
};

const generateCssCode = () => {
    const { opacity, translateY, scale, rotate, duration, delay, easing } = state.values;
    return `.prototype-motion {
  opacity: 0;
  animation: prototype-enter ${duration}ms ${easing} ${delay}ms forwards;
}

@keyframes prototype-enter {
  from {
    opacity: ${opacity};
    transform: translate3d(0, ${translateY}px, 0) scale(${scale}) rotate(${rotate}deg);
  }

  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1) rotate(0);
  }
}`;
};

const generateGsapCode = () => {
    const { opacity, translateY, scale, rotate, duration, delay } = state.values;
    const baseFrom = `{
  opacity: ${opacity},
  y: ${translateY},
  scale: ${scale},
  rotate: ${rotate}
}`;
    const baseTo = `{
  opacity: 1,
  y: 0,
  scale: 1,
  rotate: 0,
  duration: ${Number(duration / 1000).toFixed(2)},
  delay: ${state.trigger === 'scroll' ? '0' : Number(delay / 1000).toFixed(2)},
  ease: "${getGsapEase()}"`;

    if (state.trigger !== 'scroll') {
        return `import gsap from "gsap";

gsap.fromTo(".prototype-motion", ${baseFrom}, ${baseTo}
});`;
    }

    return `import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

gsap.fromTo(".prototype-motion", ${baseFrom}, ${baseTo},
  scrollTrigger: {
    trigger: ".prototype-motion",
    start: "${state.scroll.start}",
    end: "${state.scroll.end}",
    scrub: ${state.scroll.scrub},
    markers: ${state.scroll.markers},
    toggleActions: "${state.scroll.scrub ? 'play none none none' : 'play none none reverse'}"
  }
});`;
};

const renderCode = () => {
    const generators = {
        gsap: generateGsapCode,
        framer: generateFramerCode,
        css: generateCssCode,
    };

    dom.codeOutput.textContent = generators[state.format]();
};

const updateProjectTitle = () => {
    const elementLabel = {
        card: 'card',
        button: 'boton',
        modal: 'modal',
    }[state.element];

    dom.title.textContent = `${state.activePreset.title} de ${elementLabel}`;
    dom.activePresetLabel.textContent = state.activePreset.label;
};

const renderAll = () => {
    renderPresets();
    renderLibrary();
    renderElementContent();
    setControlValues();
    applyAnimation();
    renderTimeline();
    renderCode();
    updateProjectTitle();
    updateGsapStatus();
};

const setPreset = (presetId) => {
    const preset = presets.find((item) => item.id === presetId);
    if (!preset) return;

    state.activePreset = preset;
    state.values = { ...preset.values };
    renderAll();
};

const showToast = (message) => {
    dom.toast.textContent = message;
    dom.toast.classList.add('is-visible');
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => dom.toast.classList.remove('is-visible'), 1800);
};

const copyCode = async () => {
    const code = dom.codeOutput.textContent;

    try {
        await navigator.clipboard.writeText(code);
        showToast('Codigo copiado');
    } catch {
        showToast('Selecciona y copia desde Export');
    }
};

dom.presetList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-preset]');
    if (!button) return;
    setPreset(button.dataset.preset);
});

dom.libraryList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-library]');
    if (!button) return;

    const item = state.library.find((libraryItem) => libraryItem.id === button.dataset.library);
    if (item) setPreset(item.presetId);
});

Object.entries(controls).forEach(([key, input]) => {
    input.addEventListener('input', () => {
        const value = key === 'easing' ? input.value : Number(input.value);
        state.values[key] = value;
        if (outputs[key]) outputs[key].textContent = formatValue(key, value);
        applyAnimation();
        renderTimeline();
        renderCode();
    });
});

Object.entries(scrollControls).forEach(([key, input]) => {
    input.addEventListener('input', () => {
        state.scroll[key] = input.type === 'checkbox' ? input.checked : input.value;
        if (state.trigger === 'scroll') setupScrollTrigger();
        renderCode();
    });
});

$$('[data-element]').forEach((button) => {
    button.addEventListener('click', () => {
        state.element = button.dataset.element;
        $$('[data-element]').forEach((item) => item.classList.toggle('is-active', item === button));
        renderElementContent();
        updateProjectTitle();
        applyAnimation();
    });
});

$$('[data-trigger]').forEach((button) => {
    button.addEventListener('click', () => {
        state.trigger = button.dataset.trigger;
        $$('[data-trigger]').forEach((item) => item.classList.toggle('is-active', item === button));
        restartAnimation();
    });
});

$$('[data-device]').forEach((button) => {
    button.addEventListener('click', () => {
        state.device = button.dataset.device;
        $$('[data-device]').forEach((item) => item.classList.toggle('is-active', item === button));
        dom.stage.classList.toggle('is-mobile', state.device === 'mobile');
    });
});

$$('[data-format]').forEach((button) => {
    button.addEventListener('click', () => {
        state.format = button.dataset.format;
        $$('[data-format]').forEach((item) => item.classList.toggle('is-active', item === button));
        renderCode();
    });
});

dom.previewObject.addEventListener('mouseenter', () => {
    if (state.trigger === 'hover') {
        if (!playGsapAnimation()) dom.previewObject.classList.add('is-animated');
    }
});

dom.previewObject.addEventListener('mouseleave', () => {
    if (state.trigger === 'hover') {
        dom.previewObject.classList.remove('is-animated');
        killGsapInstances();
        setGsapFromState();
    }
});

dom.previewObject.addEventListener('click', () => {
    if (state.trigger === 'click') restartAnimation(true);
});

dom.restartAnimation.addEventListener('click', () => {
    restartAnimation(true);
});

dom.copyCode.addEventListener('click', copyCode);

dom.savePattern.addEventListener('click', () => {
    const nextCount = state.library.length + 1;
    state.library.unshift({
        id: `custom-${Date.now()}`,
        name: `custom-motion-${nextCount}`,
        presetId: state.activePreset.id,
    });
    renderLibrary();
    showToast('Patron guardado');
});

renderAll();
