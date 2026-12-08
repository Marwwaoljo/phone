document.addEventListener("DOMContentLoaded", () => {

    gsap.registerPlugin(ScrollTrigger);

    const heroPhone = document.querySelector("#heroPhone");
    const productPhone = document.querySelector("#productPhone");

    const hero = document.querySelector(".hero");
    const productCard = document.querySelector(".product-card");

    // السكشن الثالث
    const showcaseSection = document.querySelector(".iphone-showcase");
    const showcasePhone = document.querySelector(".showcase-phone");

    if (
        !heroPhone ||
        !productPhone ||
        !hero ||
        !productCard ||
        !showcaseSection ||
        !showcasePhone
    ) {
        console.warn("NEXO: Phone transition elements missing.");
        return;
    }


    /* =========================================================
       TIMELINES
    ========================================================= */

    let firstTimeline = null;
    let secondTimeline = null;

    let floatingClone = null;


    /* =========================================================
       GET DOCUMENT POSITION
    ========================================================= */

    function getDocumentPosition(element) {

        const rect = element.getBoundingClientRect();

        return {
            left: rect.left + window.scrollX,
            top: rect.top + window.scrollY,
            width: rect.width,
            height: rect.height
        };
    }


    /* =========================================================
       CREATE MOVING PHONE
    ========================================================= */

    function createClone() {

        if (floatingClone) {
            floatingClone.remove();
        }

        floatingClone = heroPhone.cloneNode(true);

        floatingClone.removeAttribute("id");

        floatingClone.classList.add(
            "phone-scroll-clone"
        );

        document.body.appendChild(
            floatingClone
        );

        return floatingClone;
    }


    /* =========================================================
       CLEAN
    ========================================================= */

    function killAnimations() {

        if (firstTimeline) {

            firstTimeline.scrollTrigger?.kill();
            firstTimeline.kill();

            firstTimeline = null;
        }


        if (secondTimeline) {

            secondTimeline.scrollTrigger?.kill();
            secondTimeline.kill();

            secondTimeline = null;
        }


        if (floatingClone) {

            floatingClone.remove();
            floatingClone = null;
        }
    }


    /* =========================================================
       BUILD
    ========================================================= */

    function buildAnimation() {

        killAnimations();


        /* =====================================================
           POSITIONS
        ===================================================== */

        const start =
            getDocumentPosition(heroPhone);

        const productTarget =
            getDocumentPosition(productPhone);

        const showcaseTarget =
            getDocumentPosition(showcasePhone);


        /* =====================================================
           CREATE MOVING PHONE
        ===================================================== */

        floatingClone = createClone();


        gsap.set(floatingClone, {

            position: "absolute",

            left: start.left,
            top: start.top,

            width: start.width,
            height: start.height,

            margin: 0,

            opacity: 0,

            zIndex: 99999,

            pointerEvents: "none",

            objectFit: "contain",

            transformOrigin: "center center"

        });


        /* =====================================================
           ORIGINALS
        ===================================================== */

        gsap.set(heroPhone, {
            opacity: 1
        });

        gsap.set(productPhone, {
            opacity: 0
        });

        gsap.set(showcasePhone, {
            opacity: 0
        });


        /* =====================================================
           =====================================================
           FIRST TRANSITION

           HERO
             ↓
           PRODUCT 01
           =====================================================
           ===================================================== */


        const targetCenter =
            productTarget.top +
            productTarget.height / 5;


        const desiredScroll =
            targetCenter -
            window.innerHeight * 1;


        const currentScroll =
            window.scrollY;


        const scrollDistance =
            Math.max(
                1200,
                desiredScroll - currentScroll
            );


        firstTimeline = gsap.timeline({

            scrollTrigger: {

                trigger: hero,

                start: "top top",

                end: `+=${scrollDistance}`,

                scrub: 1.2,

                invalidateOnRefresh: true,


                /* =============================================
                   ENTER HERO
                ============================================= */

                onEnter: () => {

                    gsap.set(floatingClone, {
                        opacity: 1
                    });

                    gsap.set(heroPhone, {
                        opacity: 0
                    });

                    gsap.set(productPhone, {
                        opacity: 0
                    });

                },


                /* =============================================
                   ARRIVE PRODUCT
                ============================================= */

                onLeave: () => {

                    /*
                    مهم جدًا:

                    لا نخفي الـclone هنا.

                    لأنه هو الهاتف الذي سيكمل
                    الحركة الثانية.
                    */

                    gsap.set(floatingClone, {
                        opacity: 1
                    });

                    gsap.set(productPhone, {
                        opacity: 0
                    });

                    gsap.set(heroPhone, {
                        opacity: 0
                    });

                },


                /* =============================================
                   SCROLL BACK
                ============================================= */

                onEnterBack: () => {

                    gsap.set(floatingClone, {
                        opacity: 1
                    });

                    gsap.set(productPhone, {
                        opacity: 0
                    });

                    gsap.set(heroPhone, {
                        opacity: 0
                    });

                },


                /* =============================================
                   BACK TO HERO
                ============================================= */

                onLeaveBack: () => {

                    gsap.set(floatingClone, {
                        opacity: 0
                    });

                    gsap.set(productPhone, {
                        opacity: 0
                    });

                    gsap.set(heroPhone, {
                        opacity: 1
                    });

                }

            }

        });


        /* =====================================================
           FIRST PHASE
        ===================================================== */

        firstTimeline.to(
            floatingClone,
            {

                opacity: 1,

                scale: 1.04,

                duration: 0.12,

                ease: "power1.out"

            }
        );


        /* =====================================================
           HERO → PRODUCT
        ===================================================== */

        firstTimeline.to(
            floatingClone,
            {

                left: productTarget.left,

                top: productTarget.top,

                width: productTarget.width,

                height: productTarget.height,

                scale: 1,

                rotation: 0,

                duration: 0.82,

                ease: "none"

            }
        );


        /* =====================================================
           PRODUCT SETTLE
        ===================================================== */

        firstTimeline.to(
            floatingClone,
            {

                scale: 0.97,

                duration: 0.06,

                ease: "power2.out"

            }
        );


        firstTimeline.to(
            floatingClone,
            {

                scale: 1,

                duration: 0.06,

                ease: "power2.out"

            }
        );


        /* =========================================================
           =========================================================
           SECOND TRANSITION

           PRODUCT 01
                ↓
           SHOWCASE

           مستقلة عن الحركة الأولى
           =========================================================
           ========================================================= */


        secondTimeline = gsap.timeline({

            scrollTrigger: {

                /*
                يبدأ عندما يصل قسم المنتجات
                إلى أعلى الشاشة
                */

                trigger: productCard,

                start: "top top",

                /*
                نهاية الحركة عندما يبدأ
                السكشن الثالث بالظهور
                */

                end: () => {

                    const showcaseRect =
                        showcaseSection.getBoundingClientRect();

                    const target =
                        window.scrollY +
                        showcaseRect.top -
                        window.innerHeight *3;

                    return `+=${Math.max(
                        900,
                        target - window.scrollY
                    )}`;

                },

                scrub: 1.2,

                invalidateOnRefresh: true,


                /* =============================================
                   START SECOND TRANSITION
                ============================================= */

                onEnter: () => {

                    /*
                    نستمر باستخدام نفس الهاتف
                    */

                    gsap.set(floatingClone, {
                        opacity: 1
                    });

                    gsap.set(productPhone, {
                        opacity: 0
                    });

                    gsap.set(showcasePhone, {
                        opacity: 0
                    });

                },


                /* =============================================
                   ARRIVE SHOWCASE
                ============================================= */

                onLeave: () => {

                    /*
                    لا نخفي الهاتف المتحرك.

                    سيستقر داخل السكشن الثالث.
                    */

                    gsap.set(floatingClone, {
                        opacity: 1
                    });

                    gsap.set(showcasePhone, {
                        opacity: 0
                    });

                },


                /* =============================================
                   SCROLL BACK
                ============================================= */

                onEnterBack: () => {

                    gsap.set(floatingClone, {
                        opacity: 1
                    });

                    gsap.set(showcasePhone, {
                        opacity: 0
                    });

                    gsap.set(productPhone, {
                        opacity: 0
                    });

                },


                /* =============================================
                   BACK ABOVE PRODUCT
                ============================================= */

                onLeaveBack: () => {

                    /*
                    رجوع الهاتف إلى مكان Product 01

                    ولا نغير الحركة الأولى.
                    */

                    gsap.set(floatingClone, {
                        opacity: 1
                    });

                    gsap.set(showcasePhone, {
                        opacity: 0
                    });

                    gsap.set(productPhone, {
                        opacity: 0
                    });

                }

            }

        });


        /* =====================================================
           SECOND TRANSITION

           PRODUCT → SHOWCASE
        ===================================================== */

        secondTimeline.to(
            floatingClone,
            {

                left: showcaseTarget.left,

                top: showcaseTarget.top,

                width: showcaseTarget.width,

                height: showcaseTarget.height,

                scale: 1,

                rotation: 0,

                duration: 1,

                ease: "none"

            }
        );


        /* =====================================================
           SHOWCASE SETTLE
        ===================================================== */

        secondTimeline.to(
            floatingClone,
            {

                scale: 0.97,

                duration: 0.06,

                ease: "power2.out"

            }
        );


        secondTimeline.to(
            floatingClone,
            {

                scale: 1,

                duration: 0.06,

                ease: "power2.out"

            }
        );


        /* =====================================================
           REFRESH
        ===================================================== */

        ScrollTrigger.refresh();
    }


    /* =========================================================
       INIT
    ========================================================= */

    function init() {

        requestAnimationFrame(() => {

            requestAnimationFrame(() => {

                buildAnimation();

            });

        });

    }


    /* =========================================================
       WAIT FOR IMAGES
    ========================================================= */

    if (
        heroPhone.complete &&
        productPhone.complete &&
        showcasePhone.complete
    ) {

        init();

    } else {

        window.addEventListener(
            "load",
            init,
            { once: true }
        );

    }


    /* =========================================================
       RESIZE
    ========================================================= */

    let resizeTimer;

    window.addEventListener(
        "resize",
        () => {

            clearTimeout(resizeTimer);

            resizeTimer = setTimeout(() => {

                buildAnimation();

            }, 300);

        }
    );

});