import { useEffect, useState } from "react";
import BigChartBox from "../../components/bigChartBox/BigChartBox";
import ChartBox from "../../components/chartBox/ChartBox";
import PieChartBox from "../../components/pieChartBox/PieChartBox";
import "./home.scss";
import PieChartBoxReturn from "../../components/pieChartBox/PieChartBoxReturn";
import BigChartBoxReturn from "../../components/bigChartBox/BigChartBoxReturn";

const Home = () => {
  const [suspect, setSuspects] = useState({
    title: "Total Suspects",
    number: "0",
  });
  const [exhibit, setExhibit] = useState({
    title: "Total Exhibit",
    number: "0",
  });
  const [trust, setTrust] = useState({
    title: "Total Trust Exhibit",
    number: "0",
  });
  const [returnBox, setReturnBox] = useState({
    title: "Total Return",
    number: "0",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const userResponse = await fetch(
          "http://localhost:9191/adminuser/exhibitChild/countAllSuspects",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!userResponse.ok) throw new Error("Failed to fetch suspects");
        const userData = await userResponse.json();
        setSuspects({ title: "Total Suspects", number: userData.data });

        const exhibitResponse = await fetch(
          "http://localhost:9191/adminuser/exhibitChild/countAllExhibit",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!exhibitResponse.ok) throw new Error("Failed to fetch exhibit");
        const exhibitData = await exhibitResponse.json();
        setExhibit({ title: "Total Exhibit", number: exhibitData.data });

        const trustResponse = await fetch(
          "http://localhost:9191/adminuser/trusts/countAllTrusts",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!trustResponse.ok) throw new Error("Failed to fetch trust");
        const trustData = await trustResponse.json();
        setTrust({ title: "Total Trust", number: trustData.data });

        const returnResponse = await fetch(
          "http://localhost:9191/adminuser/exhibitChild/countAllExhibitStatus?status=Fully Returned",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!returnResponse.ok) throw new Error("Failed to fetch returns");
        const returnData = await returnResponse.json();
        setReturnBox({ title: "Total Return", number: returnData.data });
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="home">
      <div className="count">
      <div className="chart-box">
        <ChartBox {...suspect} />
      </div>
      <div className="chart-box">
        <ChartBox {...exhibit} />
      </div>
      <div className="chart-box">
        <ChartBox {...trust} />
      </div>
      <div className="chart-box">
        <ChartBox {...returnBox} />
      </div>
      </div>
      <div className="exhibit">
      <div className="chart-box">
        <PieChartBox />
      </div>
      <div className="chart-box">
        <BigChartBox />
      </div>
      </div>
      <div className="return">
      <div className="chart-box">
        <PieChartBoxReturn />
      </div>
      <div className="chart-box">
        <BigChartBoxReturn />
      </div>
      </div>
    </div>
  );
};

export default Home;


// import { useEffect, useState } from "react";
// import BigChartBox from "../../components/bigChartBox/BigChartBox";
// import ChartBox from "../../components/chartBox/ChartBox";
// import PieChartBox from "../../components/pieChartBox/PieChartBox";
// import "./home.scss";
// import PieChartBoxReturn from "../../components/pieChartBox/PieChartBoxReturn";
// import BigChartBoxReturn from "../../components/bigChartBox/BigChartBoxReturn";

// const Home = () => {
//   const [suspect, setSuspects] = useState({
//     title: "Total Suspects",
//     number: "0",
//   });
//   const [exhibit, setExhibit] = useState({
//     title: "Total Exhibit",
//     number: "0",
//   });
//   const [trust, setTrust] = useState({
//     title: "Total Trust Exhibit",
//     number: "0",
//   });
//   const [returnBox, setReturnBox] = useState({
//     title: "Total Return",
//     number: "0",
//   });

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const userResponse = await fetch(
//           "http://localhost:9191/adminuser/exhibitChild/countAllSuspects",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         if (!userResponse.ok) throw new Error("Failed to fetch suspects");
//         const userData = await userResponse.json();
//         setSuspects({ title: "Total Suspects", number: userData.data });

//         const exhibitResponse = await fetch(
//           "http://localhost:9191/adminuser/exhibitChild/countAllExhibit",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         if (!exhibitResponse.ok) throw new Error("Failed to fetch exhibit");
//         const exhibitData = await exhibitResponse.json();
//         setExhibit({ title: "Total Exhibit", number: exhibitData.data });
//         const trustResponse = await fetch(
//           "http://localhost:9191/adminuser/trusts/countAllTrusts",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         if (!trustResponse.ok) throw new Error("Failed to fetch trust");

//         const trustData = await trustResponse.json();
//         setTrust({ title: "Total Trust", number: trustData.data });

//         const returnResponse = await fetch(
//           "http://localhost:9191/adminuser/exhibitChild/countAllExhibitStatus?status=Fully Returned",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         if (!returnResponse.ok) throw new Error("Failed to fetch returns");
//         const returnData = await returnResponse.json();
//         setReturnBox({ title: "Total Return", number: returnData.data });
//       } catch (error) {
//         console.error("Error fetching data:", error);
//       }
//     };

//     fetchData();
//   }, []);

//   return (
//     <div className="home">
//       <div>
//         <div className="box box2">
//           <ChartBox {...suspect} />
//         </div>
//         <div className="box box5">
//           <ChartBox {...exhibit} />
//         </div>
//         <div className="box box3">
//           <ChartBox {...trust} />
//         </div>
//         <div className="box box6">
//           <ChartBox {...returnBox} />
//         </div>
//       </div>
//       <div>
//         <div className="box box4">
//           <PieChartBox />
//         </div>
//         <div className="box box7">
//           <BigChartBox />
//         </div>
//         <div className="box box1">
//           <PieChartBoxReturn />
//         </div>

//         <div className="box box8">
//           <BigChartBoxReturn />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Home;
