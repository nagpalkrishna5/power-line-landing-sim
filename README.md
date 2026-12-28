# Power line landing simulator

When is it hard to land a drone on a swinging power line?

When the swing is fast and the camera is late. At 200 ms of delay, a slow 8 second swing barely changed the result (74% to 72%), but a 3 second swing cut it to 35%. With 200 ms of delay, a swing faster than about 2.5 seconds is better ignored than chased.

![Drone landing on a swinging line](demo.gif)


## Try it yourself

**Live page:** https://nagpalkrishna5.github.io/power-line-landing-sim/

![The full page](page.png)

## Files

- `sim.js`: the model, used by both the page and the experiment
- `experiment.js`: tunes the controller for each delay, then scores 1,000 unseen landings (`node experiment.js`)
- `results.json`: the numbers behind the charts
- `theory_line.js` and `theory.json`: the sensitivity function, checked against the simulator

## Limits

The drone is a point mass with a simple controller. The wind, the 30 cm swing and the 10 cm target are assumptions, so the percentages will not match a real drone.

By Krishna. Independent work, not affiliated with Nomadic.
