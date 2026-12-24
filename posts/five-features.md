---
title: How to fit five features into two dimensions
date: 2026-12-24
authors: Author name
tags: Toy models, Superposition
summary: A small network with two hidden units can keep track of five separate features, as long as they rarely appear together.
note: Sample post, to show the layout.
---

::: lead
A small network with two hidden units can keep track of five separate features, as long as they rarely appear together. It does so by arranging them in a pentagon.
:::

When we look inside a neural network, we would like each unit to stand for one thing. Often it does not: a single unit responds to several unrelated inputs. One explanation is *superposition*. A network that needs more features than it has dimensions stores them as overlapping directions and tolerates some confusion between them.[^toy]

The effect is easiest to see in a model small enough to draw. Here we repeat a known experiment at the smallest interesting size.

## The model

The input $x$ has five features. A matrix $W$ squeezes them into two numbers, and the same matrix expands them again:

$$\hat{x} = \mathrm{ReLU}(W^{\mathrm{T}} W x + b)$$

Training makes the output match the input by reducing the average squared error:

$$L = \mathbb{E} \sum_{i=1}^{5} (x_i - \hat{x}_i)^2$$

Each column of $W$ is a point in the plane, so we can draw what the network has learned: one arrow per feature. The one thing we change is how often each feature is switched off.

```{=html}
<figure class="wide"><div class="panels"><div><svg viewBox="-100 -100 200 200" role="img" aria-label="Arrows for five features, always on"><circle r="70" class="ring"/><path class="lost" d="M0 0L-9.7 33.0M-11.2 25.2L-9.7 33.0L-4.3 27.3"/><text x="-12.8" y="48.0">1</text><path class="lost" d="M0 0L-9.5 23.9M-10.3 16.1L-9.5 23.9L-3.6 18.7"/><text x="-13.6" y="38.6">2</text><path class="kept" d="M0 0L-60.1 20.5M-54.6 14.9L-60.1 20.5L-52.3 21.7"/><text x="-70.5" y="28.6">3</text><path class="lost" d="M0 0L-16.7 -13.0M-8.9 -11.5L-16.7 -13.0L-13.4 -5.8"/><text x="-25.4" y="-15.2">4</text><path class="kept" d="M0 0L-30.1 -52.0M-23.5 -47.7L-30.1 -52.0L-29.7 -44.1"/><text x="-35.6" y="-57.0">5</text></svg><p>Always on</p></div><div><svg viewBox="-100 -100 200 200" role="img" aria-label="Arrows for five features, off half the time"><circle r="70" class="ring"/><path class="kept" d="M0 0L-55.4 39.3M-51.8 32.3L-55.4 39.3L-47.6 38.2"/><text x="-64.4" y="50.2">1</text><path class="kept" d="M0 0L-39.0 -55.3M-32.1 -51.6L-39.0 -55.3L-37.9 -47.5"/><text x="-45.4" y="-59.8">2</text><path class="kept" d="M0 0L55.3 -39.3M51.7 -32.3L55.3 -39.3L47.5 -38.2"/><text x="64.3" y="-41.2">3</text><circle r="2.5" class="lost"/><path class="kept" d="M0 0L39.4 55.1M32.4 51.5L39.4 55.1L38.3 47.3"/><text x="45.8" y="68.6">5</text></svg><p>Off half the time</p></div><div><svg viewBox="-100 -100 200 200" role="img" aria-label="Arrows for five features, off 80% of the time"><circle r="70" class="ring"/><path class="kept" d="M0 0L70.2 -17.8M64.3 -12.6L70.2 -17.8L62.5 -19.6"/><text x="80.8" y="-16.0">1</text><path class="kept" d="M0 0L-67.4 -26.1M-59.6 -27.0L-67.4 -26.1L-62.2 -20.2"/><text x="-77.7" y="-25.6">2</text><path class="kept" d="M0 0L4.6 -72.4M7.8 -65.1L4.6 -72.4L0.6 -65.6"/><text x="5.3" y="-78.8">3</text><path class="kept" d="M0 0L38.4 61.1M31.7 57.1L38.4 61.1L37.8 53.3"/><text x="44.3" y="74.9">4</text><path class="kept" d="M0 0L-45.9 55.7M-44.2 48.0L-45.9 55.7L-38.6 52.6"/><text x="-52.9" y="68.7">5</text></svg><p>Off 80% of the time</p></div><div><svg viewBox="-100 -100 200 200" role="img" aria-label="Arrows for five features, off 95% of the time"><circle r="70" class="ring"/><path class="kept" d="M0 0L-60.1 51.7M-57.1 44.4L-60.1 51.7L-52.4 49.9"/><text x="-68.4" y="63.4">1</text><path class="kept" d="M0 0L30.9 73.0M24.9 68.0L30.9 73.0L31.5 65.2"/><text x="35.2" y="87.7">2</text><path class="kept" d="M0 0L78.9 -6.8M72.3 -2.6L78.9 -6.8L71.7 -9.8"/><text x="89.9" y="-3.3">3</text><path class="kept" d="M0 0L-67.8 -41.4M-60.0 -40.8L-67.8 -41.4L-63.7 -34.6"/><text x="-77.2" y="-42.6">4</text><path class="kept" d="M0 0L18.2 -77.4M20.1 -69.7L18.2 -77.4L13.1 -71.4"/><text x="20.7" y="-83.6">5</text></svg><p>Off 95% of the time</p></div></div>
<figcaption>What the network learns as features become rarer. Each arrow is one feature, and the circle has radius 1. Colored arrows are longer than 0.5. Each panel shows the best of eight training runs.</figcaption></figure>
```

## What changes

When every feature is always on, two dimensions hold two dimensions' worth of information, and the arrows show no clean pattern. When features are off half the time, the network keeps four of them, in two opposite pairs, and gives up on the fifth.

At 80% it keeps all five. The arrows spread out evenly, about 72 degrees apart. No two features are at right angles any more, so each one leaks a little into the others. The network accepts this because two features are rarely on at once, and the ReLU removes most of what leaks.

## Try it

This is the network from the last panel. Switch features on and see what comes out.

```{=html}
<figure><div class="model" id="model"></div>
<figcaption>Output of the trained network when the chosen features are set to 1. Colored bars are features that are on. Gray bars are features the network reports by mistake.</figcaption></figure>
<script>{const net={"W": [[-0.8582, 0.4421, 1.1278, -0.9692, 0.2597], [-0.7386, -1.0434, 0.0976, 0.5908, 1.1052]], "b": [-0.244, -0.245, -0.247, -0.249, -0.247]},on=[true,false,false,false,false],box=document.querySelector('#model');
const rows=on.map((_,i)=>{const d=document.createElement('div');d.innerHTML='<button></button><div class="track"><div class="bar"></div></div><output></output>';box.append(d);
 const b=d.firstChild;b.id='feature-'+(i+1);b.textContent='Feature '+(i+1);b.onclick=()=>{on[i]=!on[i];show()};return d});
function show(){const {W,b}=net,h=W.map(r=>r.reduce((s,w,i)=>s+w*on[i],0));
 rows.forEach((d,i)=>{const y=Math.max(0,W[0][i]*h[0]+W[1][i]*h[1]+b[i]);d.className=on[i]?'on':'';d.firstChild.setAttribute('aria-pressed',on[i]);d.querySelector('.bar').style.width=Math.min(100,y/1.6*100)+'%';d.lastChild.textContent=y.toFixed(2)})}
show();}</script>
```

## The code

The forward pass takes two lines:

```python
hidden = x @ W.T                        # five features to two numbers
output = np.maximum(hidden @ W + b, 0)  # and back again
```

The results above come from training this for 3,000 steps of 512 examples, starting from eight random choices of $W$.

[^toy]: N. Elhage et al., [Toy Models of Superposition](https://arxiv.org/abs/2209.10652), Transformer Circuits Thread, 2022.
