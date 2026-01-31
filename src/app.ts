import chip8_CPU from "./cpu.js";
console.log("load success");
let cpu = new chip8_CPU();

let lastTimeStamp: DOMHighResTimeStamp = 0;
const targetFPS = 60;
const frameInterval = 1000 / targetFPS;
const romPath = "/ROMS/4-flags.ch8"; // your file path
    const rom = await fetch(romPath)
        .then((r) => r.arrayBuffer())
        .then((data) => new Uint8Array(data));
    cpu.load(rom);
    
async function mainloop(timestamp: DOMHighResTimeStamp) {
    const deltaTime = timestamp - lastTimeStamp;

    if(deltaTime >= frameInterval){
        lastTimeStamp = timestamp - (deltaTime % frameInterval);
        for(let i = 0; i < 12; i++){cpu.emulateCycle();}

        cpu.display.refresh()
        
    }
    requestAnimationFrame(mainloop);
}
requestAnimationFrame(mainloop);
