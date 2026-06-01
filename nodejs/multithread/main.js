import { Worker, isMainThread, workerData } from "worker_threads"
import { writeSync,openSync } from "fs";

import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (isMainThread) {
    const fd = openSync('example.txt', 'w');
    const sab = new SharedArrayBuffer(4)
    const int32 = new Int32Array(sab)
    int32[0]=0

    new Worker(__filename, {
        workerData: {
            sab,
            num: true,
            fd
        }
    })
    new Worker(__filename, {
        workerData: {
            sab,
            num: false,fd
        }
    })
} else {
    const{num=false,sab,fd}=workerData
    const int32 = new Int32Array(sab)
    
    if(num){
        for(let i=0;i<26;i++){
            while(Atomics.load(int32,0)===1){
                const result = Atomics.wait(int32,0,1)
            }
            writeSync(1,i+1+' ')
            Atomics.store(int32,0,1)
            Atomics.notify(int32, 0)
        }
    }else{
        for(let i=0;i<26;i++){
            while(Atomics.load(int32,0)===0){
                Atomics.wait(int32,0,0)
            }
            writeSync(1,String.fromCodePoint('A'.codePointAt(0)+i)+' ')
            Atomics.store(int32,0,0)
            Atomics.notify(int32, 0)
        }

    }

}
