document.addEventListener('DOMContentLoaded', function() {
    let allDataEntries = [];

    // Get account number from URL if present
    const urlParams = new URLSearchParams(window.location.search);
    const accountNumber = urlParams.get('account');

    function formatAadharNumber(number) {
        if (!number) return '';
        const clean = number.replace(/[\s-]/g, '');
        return clean.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
    }

    function loadData() {
        if (chrome && chrome.storage && chrome.storage.local) {
            chrome.storage.local.get(['allData'], (result) => {
                allDataEntries = result.allData || [];
                if (accountNumber) {
                    // Find entry for specific account number
                    const entry = allDataEntries.find(entry => entry.accountNumber === accountNumber);
                    if (entry) {
                        generateAndDownloadDocx(entry);
                    }
                }
            });
        }
    }

    async function generateAndDownloadDocx(entry) {
        try {
            const response = await fetch('libs/UBGB.docx');
            const blob = await response.blob();
            const arrayBuffer = await blob.arrayBuffer();

            const zip = new PizZip(arrayBuffer);
            const doc = new docxtemplater();
            doc.loadZip(zip);

            // Prepare template data with proper variable names
            const templateData = {
                NAME: entry.fullName ? entry.fullName.trim().toUpperCase() : '',
                FSNAME: entry.fsName ? entry.fsName.trim().toUpperCase() : '',
                CIFID: (entry.cifId && entry.cifId.trim() !== '' && entry.cifId.trim() !== 'NOT PROVIDED' && entry.cifId.trim() !== 'undefined' && entry.cifId.trim() !== 'null') ? entry.cifId.trim() : '**********',
                ACNUMBER: entry.accountNumber ? entry.accountNumber.trim() : '',
                AADHAR: entry.aadharNumber ? formatAadharNumber(entry.aadharNumber).trim() : '',
                CUSMOB: entry.mobile ? entry.mobile.trim() : ''
            };

            // Set options for docxtemplater
            doc.setOptions({
                delimiters: {
                    start: '{{',
                    end: '}}'
                },
                paragraphLoop: true,
                nullGetter: () => ''
            });

            // Set the data
            doc.setData(templateData);

            // Render the document
            doc.render();

            // Generate the document
            const out = doc.getZip().generate({
                type: 'blob',
                mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            });

            // Download the file
            const filename = `UBGB_${entry.accountNumber || entry.id}.docx`;
            const link = document.createElement('a');
            link.href = URL.createObjectURL(out);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);

            // Close the window after download starts
            setTimeout(() => {
                window.close();
            }, 1000);

        } catch (error) {
            console.error('Error generating document:', error);
        }
    }

    // Start the process
    loadData();
}); 