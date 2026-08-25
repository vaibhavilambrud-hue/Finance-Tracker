const { getReportService } = require("./reports.service");

module.exports.getReportController = async (req, res, next) => {
    try {
        const report = await getReportService(req.user._id, req.query.months);
        res.status(200).json({
            message: "Report retrieved successfully",
            data: report,
        });
    } catch (error) {
        next(error);
    }
};
