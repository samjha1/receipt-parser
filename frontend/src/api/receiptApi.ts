
import axios from 'axios';

const API = 'http://localhost:5000/api';

export const parseReceipt = async (file: File) => {
  const formData = new FormData();
  formData.append('receipt', file);

  const response = await axios.post(`${API}/parse-receipt`, formData);

  return response.data;
};

export const saveReceipt = async (receipt: any) => {
  const response = await axios.post(`${API}/save-receipt`, receipt);
  return response.data;
};
