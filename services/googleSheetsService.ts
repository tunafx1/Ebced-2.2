
export const saveToGoogleSheets = async (webhookUrl: string, data: {
  name: string,
  type: string,
  question: string,
  result: string
}) => {
  if (!webhookUrl) return;

  const payload = {
    date: new Date().toLocaleString('tr-TR'),
    name: data.name,
    type: data.type,
    question: data.question,
    result: data.result
  };

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return true;
  } catch (error) {
    console.error("Sheets sync error:", error);
    return false;
  }
};
