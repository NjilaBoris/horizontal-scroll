import React, {useRef, useEffect} from 'react'
import gsap from 'gsap'
import {useGSAP} from "@gsap/react";
import {Flip} from "gsap/Flip";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import ReactLenis from "lenis/react";

gsap.registerPlugin(Flip, ScrollTrigger);

const App = () => {
    const lenisRef = useRef(null);

    useEffect(() => {
        function update(time) {
            lenisRef.current?.lenis?.raf(time * 1000);
        }

        gsap.ticker.add(update);

        return () => gsap.ticker.remove(update);
    }, []);
    const containerRef = useRef(null)
    useGSAP(() => { // Use the GSAP React hook to run animations after the component mounts
        const lightColor = getComputedStyle(document.documentElement) // Read the CSS variable --light from the root HTML element
            .getPropertyValue("--light") // Get the actual value of the --light variable (e.g., a color like #ffffff)
            .trim(); // Remove any extra spaces from the value
        const darkColor = getComputedStyle(document.documentElement) // Read the CSS variable --dark from the root HTML element
            .getPropertyValue("--dark") // Get the actual value of the --dark variable (e.g., a color like #000000)
            .trim(); // Remove any extra spaces from the value

        function interpolateColor(color1, color2, factor) { // Helper: smoothly blend between two colors
            return gsap.utils.interpolate(color1, color2, factor); // Use GSAP's interpolate to get a color between color1 and color2
        }

        gsap.to(".marquee-images", { // Animate the element with class .marquee-images
            scrollTrigger: { // Tie this animation to the page scroll position
                trigger: ".marquee", // Start tracking when the .marquee section is in view
                start: "top bottom", // When the top of .marquee hits the bottom of the viewport
                end: "top top", // End when the top of .marquee hits the top of the viewport
                scrub: true, // Make the animation follow the scroll smoothly
                onUpdate: (self) => { // Every time the user scrolls, this function runs
                    const progress = self.progress; // Get how far we are between start and end (0 to 1)
                    const xPosition = -75 + progress * 25; // Calculate a horizontal shift from -75% to -50%
                    gsap.set(".marquee-images", { // Instantly set CSS on .marquee-images
                        x: `${xPosition}%`, // Apply the calculated horizontal position as a percentage
                    });
                },
            },
        });

        let pinnedMarqueeImgClone = null; // Will store a cloned image used during the animation
        let isImgCloneActive = false; // Flag to make sure we only create one clone at a time

        function createPinnedMarqueeImgClone() { // Create a floating (fixed-position) copy of the marquee image
            if (isImgCloneActive) return; // If a clone already exists, do nothing

            const originalMarqueeImg = document.querySelector(".marquee-img.pin img"); // Find the original pinned marquee image in the DOM
            const rect = originalMarqueeImg.getBoundingClientRect(); // Get the size and position of the image on the screen
            const centerX = rect.left + rect.width / 2; // Calculate the horizontal center of the image
            const centerY = rect.top + rect.height / 2; // Calculate the vertical center of the image

            pinnedMarqueeImgClone = originalMarqueeImg.cloneNode(true); // Make an exact copy of the original image

            gsap.set(pinnedMarqueeImgClone, { // Prepare the clone's CSS so we can animate it freely
                position: "fixed", // Keep the clone fixed on the screen (doesn't move with the page)
                left: centerX - originalMarqueeImg.offsetWidth / 2 + "px", // Place the clone so its center matches the original's center (X)
                top: centerY - originalMarqueeImg.offsetHeight / 2 + "px", // Place the clone so its center matches the original's center (Y)
                width: originalMarqueeImg.offsetWidth + "px", // Match the original width
                height: originalMarqueeImg.offsetHeight + "px", // Match the original height
                transform: "rotate(-5deg)", // Give it a slight tilt for style
                transformOrigin: "center center", // Rotate around its center
                pointerEvents: "none", // Let mouse/touch events pass through (it won't block clicks)
                willChange: "transform", // Hint the browser this element will animate for better performance
                zIndex: 100, // Make sure it stays on top of other elements
            });

            document.body.appendChild(pinnedMarqueeImgClone); // Put the clone into the page so it becomes visible
            gsap.set(originalMarqueeImg, { opacity: 0 }); // Hide the original image so only the clone is seen
            isImgCloneActive = true; // Remember that the clone is active
        }

        function removePinnedMarqueeImgClone() { // Remove the floating clone and show the original again
            if (!isImgCloneActive) return; // If no clone is active, do nothing
            if (pinnedMarqueeImgClone) { // If we have a clone element
                pinnedMarqueeImgClone.remove(); // Remove it from the page
                pinnedMarqueeImgClone = null; // Clear the variable
            }
            const originalMarqueeImg = document.querySelector(".marquee-img.pin img"); // Find the original image again
            gsap.set(originalMarqueeImg, { opacity: 1 }); // Make the original image visible
            isImgCloneActive = false; // Mark that the clone is no longer active
        }

        ScrollTrigger.create({ // Create a scroll-driven scene for the horizontal section
            trigger: ".horizontal-scroll", // Watch the .horizontal-scroll section
            start: "top top", // Start when its top hits the top of the viewport
            end: () => `+=${window.innerHeight * 5}`, // End after 5 viewport heights of scrolling
            pin: true, // Pin (freeze) the section in place while you scroll through it
        });

        ScrollTrigger.create({ // Create a trigger just for entering/exiting the marquee area
            trigger: ".marquee", // Watch the .marquee section
            start: "top top", // Fire when the top of .marquee reaches the top of the viewport
            onEnter: createPinnedMarqueeImgClone, // When we enter, make the floating image clone
            onEnterBack: createPinnedMarqueeImgClone, // When scrolling back up and re-entering, make the clone again
            onLeaveBack: removePinnedMarqueeImgClone, // When we scroll above it, remove the clone
        });

        let flipAnimation = null; // Will hold a Flip animation instance (GSAP plugin) if/when created

        ScrollTrigger.create({ // Create another scroll scene to handle the full-screen image transition
            trigger: ".horizontal-scroll", // Watch the .horizontal-scroll section
            start: "top 50%", // Start when the section's top reaches halfway down the viewport
            end: () => `+=${window.innerHeight * 5.5}`, // End after 5.5 viewport heights of scrolling
            onEnter: () => { // When we first enter this range
                if (pinnedMarqueeImgClone && isImgCloneActive && !flipAnimation) { // Only proceed if a clone exists, is active, and no Flip anim yet
                    const state = Flip.getState(pinnedMarqueeImgClone); // Capture the clone's current position/size so we can animate from it

                    gsap.set(pinnedMarqueeImgClone, { // Immediately set the clone to fill the screen
                        position: "fixed", // Keep it fixed on the screen
                        left: "0px", // Align to the left edge
                        top: "0px", // Align to the top edge
                        width: "100%", // Make it as wide as the viewport
                        height: "100svh", // Make it as tall as the small viewport height (mobile friendly)
                        transform: "rotate(0deg)", // Remove the tilt
                        transformOrigin: "center center", // Keep transform origin centered
                    });

                    flipAnimation = Flip.from(state, { // Create a Flip animation from the captured state to the new full-screen state
                        duration: 1, // Animate over 1 second (we'll control progress manually)
                        ease: "none", // Linear easing since scroll will control it
                        paused: true, // Keep it paused so we can scrub it with scroll
                    });
                }
            },
            onLeaveBack: () => { // If we scroll back above the start
                if (flipAnimation) { // If a Flip animation exists
                    flipAnimation.kill(); // Destroy it so it doesn't interfere
                    flipAnimation = null; // Clear the reference
                }
                gsap.set(".container", { // Reset the main background color
                    backgroundColor: lightColor, // Back to the light color
                });
                gsap.set(".horizontal-scroll-wrapper", { // Reset the horizontal scroller position
                    x: "0%", // Move it back to the starting position
                });
            },
        });

        ScrollTrigger.create({ // Create a master onUpdate to drive multiple effects based on overall progress
            trigger: ".horizontal-scroll", // Watch the horizontal section
            start: "top 50%", // Start when its top hits the middle of the viewport
            end: () => `+=${window.innerHeight * 5.5}`, // Run for 5.5 viewport heights
            onUpdate: (self) => { // Runs on every scroll update within this range
                const progress = self.progress; // 0 to 1: how far we are from start to end

                if (progress <= 0.05) { // During the first 5% of the scroll
                    const bgColorProgress = Math.min(progress / 0.05, 1); // Normalize to 0..1 for smooth color blending
                    const newBgColor = interpolateColor( // Compute a color between light and dark
                        lightColor, // Start color
                        darkColor, // End color
                        bgColorProgress // Blend factor (0 = light, 1 = dark)
                    );
                    gsap.set(".container", { // Apply the blended background color to the main container
                        backgroundColor: newBgColor, // The current color based on progress
                    });
                } else if (progress > 0.05) { // After 5%, keep it dark
                    gsap.set(".container", { // Set the background directly to dark
                        backgroundColor: darkColor, // Final dark color
                    });
                }

                if (progress <= 0.2) { // For the first 20% of this section
                    const scaleProgress = progress / 0.2; // Normalize to 0..1 to scrub the Flip animation
                    if (flipAnimation) { // If the Flip animation exists
                        flipAnimation.progress(scaleProgress); // Advance the Flip animation based on scroll
                    }
                }

                if (progress > 0.2 && progress <= 0.95) { // Main horizontal scrolling phase
                    if (flipAnimation) { // Ensure the Flip animation is fully completed by now
                        flipAnimation.progress(1); // Jump Flip to the end state
                    }

                    const horizontalProgress = (progress - 0.2) / 0.75; // Normalize progress for this middle phase (0..1)

                    const wrapperTranslateX = -66.67 * horizontalProgress; // Calculate how far to move the wrapper (up to -66.67%)
                    gsap.set(".horizontal-scroll-wrapper", { // Move the wrapper horizontally
                        x: `${wrapperTranslateX}%`, // Apply the calculated percentage shift
                    });

                    const slideMovement = (66.67 / 100) * 3 * horizontalProgress; // Amount of slides to travel (3 slides across 66.67%)
                    const imageTranslateX = -slideMovement * 100; // Convert slides to percentage for the image clone
                    gsap.set(pinnedMarqueeImgClone, { // Move the full-screen image clone in sync
                        x: `${imageTranslateX}%`, // Apply the horizontal shift to the clone
                    });
                } else if (progress > 0.95) { // Final phase: finish the movement
                    if (flipAnimation) { // Ensure Flip is fully completed
                        flipAnimation.progress(1); // Keep it at the end
                    }
                    gsap.set(pinnedMarqueeImgClone, { // Move the image clone far left so it transitions out
                        x: "-200%", // Shift it -200% (well off-screen)
                    });
                    gsap.set(".horizontal-scroll-wrapper", { // Ensure the wrapper ends at its final position
                        x: "-66.67%", // Final shift for the horizontal wrapper
                    });
                }
            },
        });
    })
    return (
        <ReactLenis root options={{autoRaf: false}} ref={lenisRef}>

            <div className="container" ref={containerRef}>
                <section className="hero">
                    <h1>
                        Fragments of thought arranged in sequence become patterns. They unfold
                        step by step, shaping meaning as they move forward.
                    </h1>
                </section>

                <section className="marquee">
                    <div className="marquee-wrapper">
                        <div className="marquee-images">
                            <div className="marquee-img"><img src="/img-1.jpg"/></div>
                            <div className="marquee-img"><img src="/img-2.jpg"/></div>
                            <div className="marquee-img"><img src="/img-3.jpg"/></div>
                            <div className="marquee-img"><img src="/img-4.jpg"/></div>
                            <div className="marquee-img"><img src="/img-5.jpg"/></div>
                            <div className="marquee-img"><img src="/img-6.jpg"/></div>
                            <div className="marquee-img pin"><img src="/img-7.jpg"/></div>
                            <div className="marquee-img"><img src="/img-8.jpg"/></div>
                            <div className="marquee-img"><img src="/img-9.jpg"/></div>
                            <div className="marquee-img"><img src="/img-10.jpg"/></div>
                            <div className="marquee-img"><img src="/img-11.jpg"/></div>
                            <div className="marquee-img"><img src="/img-12.jpg"/></div>
                            <div className="marquee-img"><img src="/img-13.jpg"/></div>
                        </div>
                    </div>
                </section>

                <section className="horizontal-scroll">
                    <div className="horizontal-scroll-wrapper">
                        <div className="horizontal-slide horizontal-spacer"></div>
                        <div className="horizontal-slide">
                            <div className="col">
                                <h3>
                                    A landscape in constant transition, where every shape, sound,
                                    and shadow refuses to stay still. What seems stable begins to
                                    dissolve, and what fades returns again in a new form.
                                </h3>
                            </div>
                            <div className="col">
                                <img src="/slide-1.jpg"/>
                            </div>
                        </div>
                        <div className="horizontal-slide">
                            <div className="col">
                                <h3>
                                    The rhythm of motion carries us forward into spaces that feel
                                    familiar yet remain undefined. Each shift is subtle, yet
                                    together they remind us that nothing we see is ever permanent.
                                </h3>
                            </div>
                            <div className="col">
                                <img src="/slide-2.jpg"/>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="outro">
                    <h1>
                        Shadows fold into light. Shapes shift across the frame, reminding us
                        that stillness is only temporary.
                    </h1>
                </section>
            </div>
        </ReactLenis>
    )
}
export default App
