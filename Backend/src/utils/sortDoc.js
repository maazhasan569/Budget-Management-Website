export const sortDoc = (doc, compare1, compare2) => {
    const fetchedDoc = doc
    // let notFound = true
    // let idx = 0
    // while (notFound || idx <= fetchedDoc.length - 1) {
    //     if (fetchedDoc[idx].status = compare2) {
    //         notFound = false
    //     } else {
    //         idx++
    //     }
    // }
    // if (notFound) return fetchedDoc
    let swap = true
    let max = fetchedDoc.length
    let temp = ""
    while (swap) {

        swap = false
        for (let i = 0; i < max - 1; i++) {
            if (fetchedDoc[i].status === compare1 && fetchedDoc[i + 1].status === compare2) {
                temp = fetchedDoc[i]
                fetchedDoc[i] = fetchedDoc[i + 1]
                fetchedDoc[i + 1] = temp
                swap = true
            }
        }
        max = max - 1


    }
    return fetchedDoc
}