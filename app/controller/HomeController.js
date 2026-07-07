


class HomeController{
    async home(req, res){
        return res.status(200).json({
            status: true,
            message: "Home page access granted.",
            user: req.user
        })
    }
}

module.exports = new HomeController();