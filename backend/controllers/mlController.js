import axios from "axios"

class MLController {
    async predict(req, res) {
        try {
            const { features } = req.body;

            if (!features || !Array.isArray(features)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid features data'
                });
            }

            // Call the ML service
            const response = await axios.post('http://localhost:8000/predict', {
                features: features
            });

            return res.status(200).json({
                success: true,
                data: response.data
            });

        } catch (error) {
            console.error('ML Prediction Error:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing ML prediction',
                error: error.message
            });
        }
    }
}

export default new MLController();