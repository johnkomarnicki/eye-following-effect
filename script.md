# Eye Following Effect - YouTube Video Script

---

## INTRO

Little UI effects like this are what make developing fun. In this video we're building an eye-following effect with HTML, CSS, and vanilla JavaScript. Let's jump in.

Hey everyone, in this video we're going to build this eye-following effect using HTML, CSS, and vanilla JavaScript. When we move our mouse around the screen, the eyes track and follow the cursor. It's a really fun UI effect and there's some interesting math behind it. Let's jump in.

---

## PART 1: HTML STRUCTURE

Let's start with the HTML. The structure is pretty simple. We have a card with a card-body that holds our two eyes, and a card-footer for some text.

```html
<div class="card">
  <div class="card-body">
    <div class="left-eye">
      <div class="eye"></div>
    </div>
    <div class="right-eye">
      <div class="eye"></div>
    </div>
  </div>
  <div class="card-footer">
    <p class="card-title">#0062AD</p>
    <p class="card-subtitle">Cookie Monster</p>
  </div>
</div>
```

Each eye has two layers — the outer div is the white of the eye, and the inner `.eye` div is the pupil. This separation is important because we're going to rotate the outer container and let the pupil ride along with it.

---

## PART 2: CSS STYLING

For the CSS, we're centering everything on the page with CSS grid and adding a gradient background.

The card body uses flexbox to place the two eyes side by side. Each eye container is a 224px circle using `border-radius: 100%`, and the pupil inside is a smaller 76px black circle.

Here's the key part — the pupils are absolutely positioned at **different offsets** in each eye. The left eye has its pupil near the top-right, and the right eye has its pupil more toward the middle-right. This gives them that natural, slightly off-center look that makes the effect feel alive rather than robotic.

```css
.left-eye {
  .eye {
    position: absolute;
    top: 20px;
    right: 35px;
  }
}

.right-eye {
  .eye {
    position: absolute;
    top: 65px;
    right: 5px;
  }
}
```

---

## PART 3: JAVASCRIPT - FIRST ATTEMPT

Alright, now for the fun part. Let's start with the JavaScript.

My first thought was — okay, I need to listen for mouse movement, figure out the angle between the eye and the cursor, and then rotate the eye to face that direction. So let's start simple. I'll grab the left eye's pupil and listen for mousemove on the body.

```js
const leftEye = document.querySelector(".left-eye .eye");

document.body.addEventListener("mousemove", (e) => {
  const rect = leftEye.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
  leftEye.style.transform = `rotate(${angle}deg)`;
});
```

So I'm using `Math.atan2` to get the angle between the mouse position and the center of the eye, and then applying a rotation. Seems straightforward, right? But when I ran this... nothing happened. The pupil didn't move at all.

---

## PART 3a: CHALLENGE - ROTATING THE WRONG ELEMENT

Here's the problem — I was rotating the **pupil**, which is a circle. If you rotate a circle around its own center... it looks exactly the same. Nothing visually changes.

The fix is to rotate the **parent container** instead — the `.left-eye` div. Since the pupil is absolutely positioned off-center inside it, rotating the parent makes the pupil **orbit** around the center of the eye. That's the actual effect we want.

So I switched to targeting the containers instead:

```js
const eyes = document.querySelectorAll(".left-eye, .right-eye");

document.body.addEventListener("mousemove", (e) => {
  eyes.forEach((eye) => {
    const rect = eye.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    const angleDeg = angle * (180 / Math.PI);
    eye.style.transform = `rotate(${angleDeg + 90}deg)`;
  });
});
```

A couple of things to notice here. First, I'm now selecting both `.left-eye` and `.right-eye` and looping over them with `forEach`, so both eyes track independently. Second, `Math.atan2` returns **radians**, not degrees, so we need to multiply by `180 / Math.PI` to convert. I missed that initially and the rotation was barely moving since the values were so small.

The `+ 90` offset is there because the pupil starts near the top of the eye, so we need to shift the angle by 90 degrees to align correctly.

And this works! Both eyes follow the cursor. But there's still a problem...

---

## PART 3b: CHALLENGE - THE 360 DEGREE SPIN

When I moved my mouse in a full circle around the eyes, something weird happened. At a certain point, instead of smoothly continuing the rotation, the eye would snap and do a full 360-degree spin in the opposite direction.

This happens because `Math.atan2` returns values between -180 and +180 degrees. So when your mouse crosses that boundary — say going from 179 degrees to -179 degrees — the rotation value jumps by about 360 degrees. And since we have a CSS transition on the transform for smoothness, it **animates** that full 360-degree jump. Not great.

The fix is to track a **cumulative rotation** and always take the shortest path. Instead of setting the rotation directly, we calculate the **delta** between where we want to be and where we are, normalize that delta to always be between -180 and +180, and add it to our running total.

```js
const normalizeAngle = (angle) => ((((angle + 180) % 360) + 360) % 360) - 180;
```

This one-liner normalizes any angle to the -180 to 180 range. The `+ 360) % 360` part handles JavaScript's negative modulo behavior.

---

## PART 4: THE FINAL CODE

Here's what we ended up with:

```js
const RAD_TO_DEG = 180 / Math.PI;

const normalizeAngle = (angle) => ((((angle + 180) % 360) + 360) % 360) - 180;

const eyes = document.querySelectorAll(".left-eye, .right-eye");

document.body.addEventListener("mousemove", (e) => {
  eyes.forEach((eye) => {
    const rect = eye.getBoundingClientRect();
    const targetDeg =
      Math.atan2(
        e.clientY - (rect.top + rect.height / 2),
        e.clientX - (rect.left + rect.width / 2),
      ) *
        RAD_TO_DEG +
      90;

    eye.rotation = eye.rotation || 0;
    eye.rotation += normalizeAngle(targetDeg - eye.rotation);
    eye.style.transform = `rotate(${eye.rotation}deg)`;
  });
});
```

Let's walk through this one more time:

1. **`RAD_TO_DEG`** — just a constant so we're not recalculating `180 / Math.PI` every frame.
2. **`normalizeAngle`** — keeps our angle delta in the -180 to 180 range so we always rotate the short way.
3. We grab both eye containers with **`querySelectorAll`** and loop over them in the mousemove event.
4. For each eye, we get its center using **`getBoundingClientRect`**, calculate the angle to the mouse with **`Math.atan2`**, and convert to degrees.
5. We store the **cumulative rotation** directly on the DOM element with `eye.rotation`. The `|| 0` initializes it on the first mousemove.
6. We add the **normalized delta** to the current rotation, so it always takes the shortest path.

And don't forget the CSS transition — `transition: transform 0.1s ease-out` on the eye containers. That's what gives it the smooth, organic feel instead of rigid cursor tracking.

---

## OUTRO

And that's it! A fun little eye-following effect with some real challenges along the way — rotating the wrong element, forgetting to convert radians to degrees, and dealing with that 360-degree spin issue. Hopefully you learned something. If you did, drop a like and I'll see you in the next one.
