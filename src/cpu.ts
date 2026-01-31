import {Display} from './display.js';

const chip8_fontset: number[] =[ 
  0xF0, 0x90, 0x90, 0x90, 0xF0, // 0
  0x20, 0x60, 0x20, 0x20, 0x70, // 1
  0xF0, 0x10, 0xF0, 0x80, 0xF0, // 2
  0xF0, 0x10, 0xF0, 0x10, 0xF0, // 3
  0x90, 0x90, 0xF0, 0x10, 0x10, // 4
  0xF0, 0x80, 0xF0, 0x10, 0xF0, // 5
  0xF0, 0x80, 0xF0, 0x90, 0xF0, // 6
  0xF0, 0x10, 0x20, 0x40, 0x40, // 7
  0xF0, 0x90, 0xF0, 0x90, 0xF0, // 8
  0xF0, 0x90, 0xF0, 0x10, 0xF0, // 9
  0xF0, 0x90, 0xF0, 0x90, 0x90, // A
  0xE0, 0x90, 0xE0, 0x90, 0xE0, // B
  0xF0, 0x80, 0x80, 0x80, 0xF0, // C
  0xE0, 0x90, 0x90, 0x90, 0xE0, // D
  0xF0, 0x80, 0xF0, 0x80, 0xF0, // E
  0xF0, 0x80, 0xF0, 0x80, 0x80  // F
];

function randomBetween0and255() { // min and max included 
  return Math.floor(Math.random() * (255 - 0 + 1) + 0);
}

const executeInstruction = new Map<number, (value: any) => any>();

executeInstruction.set(0x0000, (cpu) => {
    switch (cpu.opcode & 0x0FFF) {
        case 0x00E0:
            //clear display
            cpu.display.reset();
            cpu.pc += 2;
            break;
        default:
            cpu.pc = cpu.stack[cpu.sp];
            cpu.sp--;
            break;
    }
})

executeInstruction.set(0x1000, (cpu: chip8_CPU) => {
    cpu.pc = cpu.opcode & 0x0FFF
})

executeInstruction.set(0x2000, (cpu: chip8_CPU) => {
    cpu.stack[cpu.sp] = cpu.pc
    cpu.pc += 2
    cpu.pc = cpu.opcode & 0x0FFF
})

executeInstruction.set(0x3000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    if(cpu.V[x] == (cpu.opcode & 0x00FF)){
        cpu.pc += 4
    }
    else{
        cpu.pc += 2
    }
})

executeInstruction.set(0x4000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    if(cpu.V[x] != (cpu.opcode & 0x00FF)){
        cpu.pc += 4
    }
    else{
        cpu.pc += 2
    }
})

executeInstruction.set(0x5000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    const y = (cpu.opcode & 0x00F0) >> 4
    if(cpu.V[x] != cpu.V[y] ){
        cpu.pc += 4
    }
    else{
        cpu.pc += 2
    }
})

executeInstruction.set(0x6000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    cpu.V[x] = (cpu.opcode & 0x00FF)
    cpu.pc += 2
})

executeInstruction.set(0x7000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    cpu.V[x] = cpu.V[x] + (cpu.opcode & 0x00FF)
    cpu.pc += 2
})

executeInstruction.set(0x8000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8
    const y = (cpu.opcode & 0x00F0) >> 4
    switch(cpu.opcode & 0x000F){
        case 0x0000:
            cpu.V[x] = cpu.V[y]
            
            break;

        case 0x0001:
            cpu.V[x] = cpu.V[x] | cpu.V[y]
            break;

        case 0x0002:
            cpu.V[x] = cpu.V[x] & cpu.V[y]
            break;

        case 0x0003:
            cpu.V[x] = cpu.V[x] ^ cpu.V[y]
            break;
        
        case 0x0004:
            cpu.V[0xF] = (cpu.V[x] + cpu.V[y]) > 0xFF ? 1 : 0;
            cpu.V[x] = (cpu.V[x] + cpu.V[y]) & 0xFF 
            break;

        case 0x0005:
            cpu.V[0xF] = cpu.V[x] > cpu.V[y] ? 1 : 0;
            cpu.V[x] = (cpu.V[x] - cpu.V[y]) & 0xFF;
            break;

        case 0x0006:
            cpu.V[0xF] = cpu.V[x] & 0x01;
            cpu.V[x] >> 1;
            break;

        case 0x0007:
            cpu.V[0xF] = cpu.V[y] > cpu.V[x] ? 1 : 0;
            cpu.V[x] = (cpu.V[y] - cpu.V[x]) & 0xFF;
            break;
        
        case 0x000E:
            cpu.V[0xF] = (cpu.V[x] & 0x80) >> 1;
            cpu.V[x] << 1;
            break;
    }

    cpu.pc += 2
})

executeInstruction.set(0x9000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    const y = (cpu.opcode & 0x0F00) >> 4;
    if (cpu.V[x] != cpu.V[y]){
        cpu.pc += 4
    }
    else{
        cpu.pc += 2
    }
})

executeInstruction.set(0xA000, (cpu: chip8_CPU) => {
    cpu.I = cpu.opcode & 0x0FFF
    cpu.pc += 2    
})

executeInstruction.set(0xB000, (cpu: chip8_CPU) => {
    cpu.pc = (cpu.opcode & 0x0FFF) + cpu.V[0] 
})

executeInstruction.set(0xC000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    cpu.V[x] = randomBetween0and255() & (cpu.opcode & 0x00FF) 
})

executeInstruction.set(0xD000, (cpu: chip8_CPU) => {
    // Draw n-byte sprite
    const x = cpu.V[(cpu.opcode & 0x0F00) >> 8] & 63
    const y = cpu.V[(cpu.opcode & 0x00F0) >> 4] & 31
    const n = cpu.opcode & 0x000F
    cpu.V[0xF] = 0

    for(let row = 0; row < n; row++){
        const value = cpu.memory[cpu.I + row]

        if(cpu.display.ctx){
            for(let col = 0; col < 8; col++){
                if((value & (0x80 >> col)) !== 0){
                    const px = x+col
                    const py = y+row
                    if(cpu.display.gfx[px][py] === 1){
                        cpu.V[0xF] = 1
                    }

                    cpu.display.gfx[px][py] ^= 1
                }        
            }
        }
    }
    cpu.pc += 2 
})

executeInstruction.set(0xE000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    switch(cpu.opcode & 0x00FF){
        case 0x009E:
            if(cpu.key[cpu.V[x]] != 0 ){
                cpu.pc += 4
            }
            else{
                cpu.pc += 2
            }
            break; 
        
        case 0x00A1:
            if(cpu.key[cpu.V[x]] == 0 ){
                cpu.pc += 4
            }
            else{
                cpu.pc += 2
            }
            break;
    }
})

executeInstruction.set(0xF000, (cpu: chip8_CPU) => {
    const x = (cpu.opcode & 0x0F00) >> 8;
    switch(cpu.opcode & 0x00FF){
        case 0x0007:
            cpu.V[x] = cpu.delay_timer
        
        case 0x000A:
            
    }
    cpu.memory[cpu.I] = cpu.V[x] / 100
    cpu.memory[cpu.I + 1] = (cpu.V[x] / 10) % 10
    cpu.memory[cpu.I + 2] = (cpu.V[x] % 100) % 10
    
    cpu.pc += 2
})


export default class chip8_CPU{
    opcode: number;
    memory: Uint8Array;
    V: Uint8Array;
    I: number;
    pc: number;
    delay_timer: number;
    sound_timer: number;
    stack: Uint16Array;
    sp: number
    key: Uint8Array;
    display: Display
    constructor(){
        this.opcode = 0
        this.memory = new Uint8Array(4096)
        this.V = new Uint8Array(16)
        this.I = 0
        this.pc = 0x200
        this.delay_timer = 0
        this.sound_timer = 0
        this.stack = new Uint16Array(16)
        this.sp = 0
        this.key = new Uint8Array(16)
        this.display = new Display()

        for(let i = 0; i < chip8_fontset.length; i++){
            this.memory[i + 0x050] = chip8_fontset[i]
        }

    }

    load(data: Uint8Array){
        for (let i = 0; i < data.length; i++) {
            this.memory[i + 0x200] = data[i];
            console.log(this.memory[i + 0x200].toString(16));
        }
    }

    emulateCycle(){
        this.opcode = this.memory[this.pc] << 8 | this.memory[this.pc +1];
        
        const fn = executeInstruction.get(this.opcode & 0xF000);
        if(fn) {
            fn(this)
            console.log("opcode:" + [...this.opcode.toString(16)]);
            console.log("pc:" + [...this.pc.toString(16)]);
        };

        console.log([...this.V])
    }

    timerTicks(){
        if(this.sound_timer){
            this.sound_timer--
        }
        if(this.delay_timer){
            this.delay_timer--
        }
    }
    
}

