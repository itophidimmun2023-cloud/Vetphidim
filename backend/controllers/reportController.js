import {
  exportReportExcel,
  generateReportData,
} from '../services/reportService.js';

export const buildDownloadQuery = (query) => ({
  ...query,
  reportType: query.reportType || 'custom',
});

export const getReportJson = (forcedType) => async (req, res) => {
  try {
    const query = {
      ...req.query,
      reportType: forcedType || req.query.reportType || 'custom',
    };
    const reportData = await generateReportData(query);
    res.json(reportData);
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate report.' });
  }
};

export const downloadExcelReport = async (req, res) => {
  try {
    const reportData = await generateReportData(buildDownloadQuery(req.query));
    await exportReportExcel(reportData, res);
  } catch (error) {
    res.status(500).json({ message: 'Failed to export Excel report.' });
  }
};


