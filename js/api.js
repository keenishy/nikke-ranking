import { db, collection, getDocs, addDoc, doc, deleteDoc, updateDoc, query } from './firebase.js';

export async function fetchSoloData() {
    const q = query(collection(db, "solo"));
    const snapshot = await getDocs(q);
    let data = [];
    snapshot.forEach((doc) => { data.push({ id: doc.id, ...doc.data() }); });
    
    data.sort((a, b) => {
        const matchA = a.season ? a.season.match(/시즌\s*(\d+)/) : null;
        const matchB = b.season ? b.season.match(/시즌\s*(\d+)/) : null;
        const numA = matchA ? parseInt(matchA[1], 10) : 0;
        const numB = matchB ? parseInt(matchB[1], 10) : 0;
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
