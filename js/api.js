import { db, collection, getDocs, addDoc, doc, deleteDoc, updateDoc, query } from './firebase.js';

export async function fetchSoloData() {
    const q = query(collection(db, "solo"));
    const snapshot = await getDocs(q);
    let data = [];
    snapshot.forEach((doc) => { data.push({ id: doc.id, ...doc.data() }); });
    
    data.sort((a, b) => {
        // 기존 오류 원인: .replace(/[^0-9]/g, '') 를 사용하면 문자열 내의 모든 숫자를 합쳐버림
        // 예: "시즌31<br>퀸001" -> "31001" -> 31,001 이 되어서 40보다 크게 인식됨.
        // 해결: .match(/\d+/) 를 사용하여 "첫 번째로 등장하는 숫자"만 추출.
        const matchA = String(a.season || "").match(/\d+/);
        const matchB = String(b.season || "").match(/\d+/);
        
        const numA = matchA ? parseInt(matchA[0], 10) : 0;
        const numB = matchB ? parseInt(matchB[0], 10) : 0;
        
        return numB - numA;
    });
    return data;
}

export async function fetchCoopData() {
    const q = query(collection(db, "coop"));
    const snapshot = await getDocs(q);
    let data = [];
    snapshot.forEach((doc) => { data.push({ id: doc.id, ...doc.data() }); });
    
    data.sort((a, b) => {
        let dateA = a.date || "";
        let dateB = b.date || "";
        if (a.boss === "지즈" && dateA === "") dateA = "26.01.30";
        if (b.boss === "지즈" && dateB === "") dateB = "26.01.30";
        return dateB.localeCompare(dateA); 
    });
    return data;
}

export async function addRecord(collectionName, dataObj) {
    if(!dataObj.createdAt) dataObj.createdAt = Date.now();
    await addDoc(collection(db, collectionName), dataObj);
}

export async function updateRecord(collectionName, docId, dataObj) {
    await updateDoc(doc(db, collectionName, docId), dataObj);
}

export async function deleteRecord(collectionName, docId) {
    await deleteDoc(doc(db, collectionName, docId));
}
