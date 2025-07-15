import "./ChartBox.scss";

type Props = {
  title: string;
  number: number | string;
};
const ChartBox = (props: Props) => {
  return (
    <div className="ChartBox">      
      <div className="number">
        <span>{props.number}</span>
      </div>
      <div className="title">
        <span>{props.title}</span>
      </div>
    </div>
  );
};

export default ChartBox;
