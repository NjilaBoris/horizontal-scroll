import React from 'react'

const App = () => {
    return (<div className="container">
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
        </div>)
}
export default App
