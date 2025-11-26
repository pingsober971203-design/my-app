export const uploadFileToParse = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch('https://api.parse.com/1/files', {
    method: 'POST',
    body: formData,
  });
  const data = await response.json();
  return data;
}