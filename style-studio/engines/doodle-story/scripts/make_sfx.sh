#!/bin/bash
# usage: make_sfx.sh <out_dir> — synthesises the doodle-story sound effects with ffmpeg (no downloads)
set -e
O="$1"; mkdir -p "$O"
f() { ffmpeg -loglevel error -y "$@"; }
f -f lavfi -i "aevalsrc='0.8*sin(2*PI*(500+5000*t)*t)*exp(-30*t)':d=0.12" "$O/pop.wav"
f -f lavfi -i "aevalsrc='0.8*sin(2*PI*(1200+6000*t)*t)*exp(-35*t)':d=0.1" "$O/pop_hi.wav"
f -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.7" -af "highpass=f=300,lowpass=f=4000,afade=t=in:d=0.3,afade=t=out:st=0.35:d=0.35" "$O/whoosh.wav"
f -f lavfi -i "anoisesrc=d=0.35:c=white:a=0.6" -af "highpass=f=1500,afade=t=in:d=0.12,afade=t=out:st=0.15:d=0.2" "$O/swipe.wav"
f -f lavfi -i "aevalsrc='0.9*sin(2*PI*(90-120*t)*t)*exp(-12*t)':d=0.35" "$O/thump.wav"
f -f lavfi -i "aevalsrc='0.5*(sin(2*PI*1318*t)+0.5*sin(2*PI*2636*t))*exp(-5*t)':d=1.0" "$O/ding.wav"
f -f lavfi -i "aevalsrc='0.6*sin(2*PI*(220+120*sin(28*t)*exp(-4*t))*t)*exp(-3*t)':d=0.7" "$O/boing.wav"
f -f lavfi -i "aevalsrc='0.4*sin(2*PI*(150+700*t*t)*t)':d=1.3" -af "afade=t=in:d=0.4,afade=t=out:st=1.1:d=0.2" "$O/riser.wav"
f -f lavfi -i "anoisesrc=d=0.03:c=white:a=0.8" -af "highpass=f=2000" "$O/click.wav"
f -f lavfi -i "aevalsrc='0.35*(sin(2*PI*196*t)+sin(2*PI*233*t)+sin(2*PI*277*t))*exp(-2.2*t)':d=1.4" "$O/sting.wav"
f -f lavfi -i "aevalsrc='0.5*sin(2*PI*(440-260*t)*t)*exp(-1.5*t)':d=1.2" "$O/sad.wav"
f -f lavfi -i "aevalsrc='0.4*(sin(2*PI*523*t)*lt(t,0.12)+sin(2*PI*659*t)*between(t,0.12,0.24)+sin(2*PI*784*t)*between(t,0.24,0.36)+sin(2*PI*1046*t)*gt(t,0.36))*exp(-2*(t-0.36)*gt(t,0.36))':d=1.0" "$O/tada.wav"
f -f lavfi -i "aevalsrc='0.6*sin(2*PI*880*t)*lt(mod(t,0.25),0.12)':d=1.0" "$O/notify.wav"
f -f lavfi -i "anoisesrc=d=0.5:c=brown:a=0.9" -af "lowpass=f=600,afade=t=out:st=0.05:d=0.45,volume=2" "$O/impact.wav"
f -f lavfi -i "aevalsrc='0.3*sin(2*PI*(1500+800*sin(2*PI*14*t))*t)*lt(mod(t,0.07),0.035)':d=0.6" "$O/typing.wav"
# pencil scratching on paper (looped while a stroke is drawn): grainy high noise with a stroke rhythm
f -f lavfi -i "anoisesrc=d=1.2:c=white:a=0.5" -af "highpass=f=2200,lowpass=f=7500,volume='0.55+0.45*sin(2*PI*7*t)':eval=frame,afade=t=in:d=0.04,afade=t=out:st=1.15:d=0.05" "$O/pencil.wav"
f -f lavfi -i "anoisesrc=d=0.6:c=pink:a=0.7" -af "highpass=f=500,lowpass=f=5000,volume='0.4+0.6*abs(sin(2*PI*5*t))':eval=frame,afade=t=in:d=0.08,afade=t=out:st=0.35:d=0.25" "$O/paper.wav"
f -f lavfi -i "anoisesrc=d=0.25:c=pink:a=0.8" -af "highpass=f=800,afade=t=in:d=0.02,afade=t=out:st=0.08:d=0.17" "$O/flip.wav"
echo "sfx: $(ls "$O" | wc -l | tr -d ' ') files in $O"
